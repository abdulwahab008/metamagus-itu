import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { Maximize2, Minimize2 } from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowsUpDownLeftRight, faArrowUp, faArrowDown, faArrowLeft, faArrowRight } from '@fortawesome/free-solid-svg-icons';




const ThreeJSViewer = ({ shapeType, width, height, depth }) => {
  const [fullScreenView, setFullScreenView] = useState(null);
  const [shapePosition, setShapePosition] = useState({ x: 0, y: 0, z: 0 });
  const [showMoveControls, setShowMoveControls] = useState(false);
  const containerRefs = useRef({});
  const shapeRef = useRef(null);
  const rendererRefs = useRef({});
  const sceneRefs = useRef({});
  const cameraRefs = useRef({});

  const validateDimension = (value, defaultValue = 2) => {
    const parsed = parseFloat(value);
    return !isNaN(parsed) && parsed > 0 ? parsed : defaultValue;
  };

  const validDimensions = {
    width: validateDimension(width),
    height: validateDimension(height),
    depth: validateDimension(depth),
  };

  const createShape = (type, dimensions) => {
    const { width, height, depth } = dimensions;
    let geometry;

    switch (type) {
      case 'cube':
        geometry = new THREE.BoxGeometry(width, height, depth);
        break;
      case 'sphere':
        geometry = new THREE.SphereGeometry(Math.min(width, height, depth) / 2, 32, 32);
        break;
      case 'cylinder':
        geometry = new THREE.CylinderGeometry(width / 2, width / 2, height, 32);
        break;
      case 'torus':
        geometry = new THREE.TorusGeometry(Math.max(width, depth) / 2, Math.min(width, depth) / 4, 16, 100);
        break;
      case 'cone':
        geometry = new THREE.ConeGeometry(width / 2, height, 32);
        break;
      case 'octahedron':
        geometry = new THREE.OctahedronGeometry(Math.min(width, height, depth) / 2);
        break;
      case 'tetrahedron':
        geometry = new THREE.TetrahedronGeometry(Math.min(width, height, depth) / 2);
        break;
      case 'dodecahedron':
        geometry = new THREE.DodecahedronGeometry(Math.min(width, height, depth) / 2);
        break;
      case 'icosahedron':
        geometry = new THREE.IcosahedronGeometry(Math.min(width, height, depth) / 2);
        break;
      case 'torusKnot':
        geometry = new THREE.TorusKnotGeometry(width / 2, Math.min(width, depth) / 10, 100, 16);
        break;
      case 'ring':
        geometry = new THREE.RingGeometry(width / 3, width / 2, 32);
        break;
      case 'plane':
        geometry = new THREE.PlaneGeometry(width, height);
        break;
      case 'capsule':
        geometry = new THREE.CapsuleGeometry(width / 2, height / 2, 4, 8);
        break;
      case 'polyhedron':
        geometry = new THREE.PolyhedronGeometry([1, 1, 1], [1, 1, 1], width);
        break;
      case 'lathe':
        const points = [];
        for (let i = 0; i < 10; i++) {
          points.push(new THREE.Vector2(Math.sin(i * 0.2) * width, (i - 5) * height / 10));
        }
        geometry = new THREE.LatheGeometry(points);
        break;
      case 'tube':
        const path = new THREE.Curve();
        path.getPoint = (t) => {
          const tx = Math.sin(2 * Math.PI * t);
          const ty = Math.cos(2 * Math.PI * t);
          const tz = 2 * t;
          return new THREE.Vector3(tx, ty, tz);
        };
        geometry = new THREE.TubeGeometry(path, 100, Math.min(width, height) / 10, 16, false);
        break;
      default:
        geometry = new THREE.BoxGeometry(width, height, depth);
    }

    // Lit material so faces shade differently and the shape reads as 3D
    const material = new THREE.MeshStandardMaterial({
      color: 0x0077ff,
      metalness: 0.25,
      roughness: 0.45,
      side: THREE.DoubleSide, // ring and plane are single-sided surfaces
    });
    return new THREE.Mesh(geometry, material);
  };


  


  const initializeScene = (container, position, viewType) => {
    if (!container) return;

    const scene = new THREE.Scene();
    sceneRefs.current[viewType] = scene;

    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(...position);
    camera.lookAt(scene.position);
    cameraRefs.current[viewType] = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.screenSpacePanning = true;
    controls.minDistance = 2;
    controls.maxDistance = 20;

    // Lighting: soft fill from all sides plus key and rim lights for shading
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    scene.add(new THREE.HemisphereLight(0xffffff, 0x223344, 0.9));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x88aaff, 0.6);
    rimLight.position.set(-6, -4, -5);
    scene.add(rimLight);

    const shape = createShape(shapeType, validDimensions);
    shape.position.set(shapePosition.x, shapePosition.y, shapePosition.z);
    shapeRef.current = shape;
    scene.add(shape);

    rendererRefs.current[viewType] = renderer;

    return () => {
      scene.remove(shape);
      shape.geometry.dispose();
      shape.material.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  };

  const updateShape = () => {
    Object.entries(sceneRefs.current).forEach(([viewType, scene]) => {
      if (shapeRef.current) {
        scene.remove(shapeRef.current);
        shapeRef.current.geometry.dispose();
        shapeRef.current.material.dispose();
      }
      const newShape = createShape(shapeType, validDimensions);
      newShape.position.set(shapePosition.x, shapePosition.y, shapePosition.z);
      shapeRef.current = newShape;
      scene.add(newShape);
    });
  };

  useEffect(() => {
    Object.entries(views).forEach(([viewType, view]) => {
      if (containerRefs.current[viewType]) {
        const cleanup = initializeScene(containerRefs.current[viewType], view.position, viewType);
        return () => {
          if (cleanup) cleanup();
        };
      }
    });

    const animate = () => {
      requestAnimationFrame(animate);
      Object.values(rendererRefs.current).forEach((renderer, index) => {
        const scene = sceneRefs.current[Object.keys(views)[index]];
        const camera = cameraRefs.current[Object.keys(views)[index]];
        if (scene && camera) {
          renderer.render(scene, camera);
        }
      });
    };

    animate();

    return () => {
      Object.values(rendererRefs.current).forEach(renderer => renderer.dispose());
    };
  }, []);

  useEffect(() => {
    updateShape();
  }, [shapeType, validDimensions, shapePosition]);
  

  const handleFullScreen = (viewType) => {
    setFullScreenView(viewType);
  };

  const handleExitFullScreen = () => {
    setFullScreenView(null);
  };

  const handleMoveShape = (direction) => {
    const moveDistance = 0.1;
    setShapePosition(prev => {
      const newPosition = { ...prev };
      switch (direction) {
        case 'up':
          newPosition.y += moveDistance;
          break;
        case 'down':
          newPosition.y -= moveDistance;
          break;
        case 'left':
          newPosition.x -= moveDistance;
          break;
        case 'right':
          newPosition.x += moveDistance;
          break;
      }
      return newPosition;
    });
  };

  const toggleMoveControls = () => {
    setShowMoveControls(!showMoveControls);
  };

  const views = {
    simple: { position: [0, 0, 10], label: "Simple View" },
    xy: { position: [10, 0, 0], label: "XY View" },
    yz: { position: [0, 10, 0], label: "YZ View" },
    perspective: { position: [10, 10, 10], label: "Perspective View" }
  };

  useEffect(() => {
    Object.entries(views).forEach(([viewType, view]) => {
      if (containerRefs.current[viewType]) {
        const cleanup = initializeScene(containerRefs.current[viewType], view.position, viewType);
        return () => {
          if (cleanup) cleanup();
        };
      }
    });
  }, [shapeType, validDimensions, shapePosition]);

  const ViewContainer = ({ viewType, view }) => (
    <div style={{
      position: 'relative',
      width: '100%',
      height: fullScreenView === viewType ? '100vh' : '45vh',
      transition: 'all 0.3s ease'
    }}>
      <div
        ref={(el) => (containerRefs.current[viewType] = el)}
        style={{ width: '100%', height: '100%', border: '1px solid black' }}
      />
      <div style={{
        position: 'absolute',
        top: '10px',
        right: '10px',
        display: 'flex',
        gap: '5px',
        background: 'rgba(255,255,255,0.7)',
        padding: '5px',
        borderRadius: '5px'
      }}>
        {fullScreenView === viewType ? (
          <button onClick={handleExitFullScreen} style={{ padding: '2px' }}>
            <Minimize2 size={16} />
          </button>
        ) : (
          <button onClick={() => handleFullScreen(viewType)} style={{ padding: '2px' }}>
            <Maximize2 size={16} />
          </button>
        )}
      </div>
      <div style={{
        position: 'absolute',
        bottom: '5px',
        left: '5px',
        background: 'rgba(255,255,255,0.7)',
        padding: '5px',
        borderRadius: '5px'
      }}>
        {view.label}
      </div>
      <div style={{
        position: 'absolute',
        bottom: '10px',
        right: '10px',
        background: 'rgba(255,255,255,0.7)',
        padding: '5px',
        borderRadius: '5px'
      }}>
        <FontAwesomeIcon 
          icon={faArrowsUpDownLeftRight} 
          onClick={toggleMoveControls}
          style={{ cursor: 'pointer' }}
        />
      </div>
      {showMoveControls && (
        <div style={{
          position: 'absolute',
          bottom: '50px',
          right: '10px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: '2px',
        }}>
          <div></div>
          <FontAwesomeIcon 
            icon={faArrowUp} 
            onClick={() => handleMoveShape('up')} 
            style={{ color: 'red', cursor: 'pointer' }}
          />
          <div></div>
          <FontAwesomeIcon 
            icon={faArrowLeft} 
            onClick={() => handleMoveShape('left')} 
            style={{ color: 'green', cursor: 'pointer' }}
          />
          <div></div>
          <FontAwesomeIcon 
            icon={faArrowRight} 
            onClick={() => handleMoveShape('right')} 
            style={{ color: 'blue', cursor: 'pointer' }}
          />
          <div></div>
          <FontAwesomeIcon 
            icon={faArrowDown} 
            onClick={() => handleMoveShape('down')} 
            style={{ color: 'yellow', cursor: 'pointer' }}
          />
          <div></div>
        </div>
      )}
    </div>
  );

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: fullScreenView ? '1fr' : 'repeat(2, 1fr)',
      gap: '2px',
      height: '95vh',
      overflow: 'hidden'
    }}>
      {Object.entries(views).map(([viewType, view]) => (
        (!fullScreenView || fullScreenView === viewType) && (
          <ViewContainer key={viewType} viewType={viewType} view={view} />
        )
      ))}
    </div>
  );
};

export default ThreeJSViewer;