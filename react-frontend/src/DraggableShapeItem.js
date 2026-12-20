import React from 'react';
import { useDrag } from 'react-dnd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCube, faCircle, faCalendar, faRing, faPlay } from '@fortawesome/free-solid-svg-icons';
import { faCodepen } from '@fortawesome/free-brands-svg-icons';


const shapeIcons = {
  cube: faCube,
  sphere: faCircle,
  cylinder: faCalendar,
  torus: faRing,
  cone: faPlay,
  octahedron: faCodepen,


};

const DraggableShapeItem = ({ shape }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'SHAPE',
    item: { shape },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  return (
    <div
      ref={drag}
      className="shape-chip"
      title={`Drag ${shape} onto the canvas`}
      style={{ opacity: isDragging ? 0.5 : 1 }}
    >
      <FontAwesomeIcon icon={shapeIcons[shape] || faCube} size="lg" />
      <span className="shape-chip-label">{shape}</span>
    </div>
  );
};

export default DraggableShapeItem;