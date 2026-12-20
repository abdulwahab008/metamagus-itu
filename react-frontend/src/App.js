import React, { useState,useCallback  } from 'react';
import { useEffect } from 'react';
import { useDrop } from 'react-dnd';
import { ResizableBox } from 'react-resizable';
import FileExplorer from './FileExplorer';
import Terminal from './Terminal';
import AdvancedNavbar from './AdvancedNavbar';
import './index.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCube, faPlay, faBars, faChartSimple, faPrescriptionBottle, faFolderTree, faCircle, faEye, faRing, faUpload, faTerminal, faRuler, faFileUpload, faFlask, faShapes, faSwatchbook } from '@fortawesome/free-solid-svg-icons';
import ThreeJSViewer from './ThreeJSViewer';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';




const ContentArea = ({ content, onShapeDrop }) => {
  const [, drop] = useDrop(() => ({
    accept: 'SHAPE',
    drop: (item, monitor) => {
      const offset = monitor.getClientOffset();
      onShapeDrop(item.shape, { x: offset.x, y: offset.y });
    },
  }));

  return (
    <div ref={drop} className="content-area">
      <div className="blank-area">
        {console.log('Rendering ContentArea with content:', content)}

        {!content ? (
          <>
            {console.warn('ContentArea received null content.')}
            <p>No content uploaded.</p>
          </>
        ) : (
          (() => {
            switch (content.type) {
              case 'text':
                return <pre><code>{content.content}</code></pre>;
              case 'image':
                return (
                  <div>
                    <h2>Absorption Model Prediction Results</h2>
                    <img src={content.content} alt="file content" />
                  </div>
                );
              case 'model1Prediction':
                return (
                  <div>
                    <h2>Transmission Model Prediction Results</h2>
                    <img src={`data:image/png;base64,${content.plot_url}`} alt="Model 1 prediction graph" />
                    <pre>{JSON.stringify(content.prediction, null, 2)}</pre>
                  </div>
                );
              case 'model2Prediction':
                return (
                  <div className="inverse-model-container">
                    <h2>Inverse Model Prediction Results</h2>
                    <img
                      className="prediction-image"
                      src={`data:image/png;base64,${content.prediction_plot_url}`}
                      alt="Prediction Plot"
                    />
                    <div className="prediction-values">
                      <h2>Length: {content.prediction[0][0].toFixed(2)}</h2>
                      <h2>Width: {content.prediction[0][1].toFixed(2)}</h2>
                      <h2>Height: {content.prediction[0][2].toFixed(2)}</h2>
                      <h2>Period: {content.prediction[0][3].toFixed(2)}</h2>
                    </div>
                  </div>
                );
              case 'graphPrediction':
                return (
                  <div>
                    <img src={`data:image/png;base64,${content.plot_url}`} alt="CSV graph" />
                    {/* /csv_graph draws amplitude and polar phase in one image (plot_url);
                        only show a separate polar image if the backend sends one */}
                    {content.polar_plot_url && (
                      <img src={`data:image/png;base64,${content.polar_plot_url}`} alt="Polar Plot" />
                    )}
                  </div>
                );
              case 'shape':
                return (
                  <ThreeJSViewer
                    shapeType={content.shapeType}
                    width={content.width}
                    height={content.height}
                    depth={content.depth}
                  />
                );
              default:
                console.error('Unsupported content type:', content.type);
                return <div>Unsupported content type.</div>;
            }
          })()
        )}
      </div>
    </div>
  );
};




const FormDataDisplay = ({ formData }) => {
  console.log('Rendering FormDataDisplay with formData:', formData);

  const tabNames = {
    structureModeling: "Structure Modeling",
    geometrySelection: "Geometry Selection:",
    result: "Result",
    materialType: "Material Type",
    operatingWavelength: "Operating Wavelength",
    simulationModeling:"Simulation Modeling",
    structureDesign: "Structure Design",
    view: "View",
    resonater: "Resonater Material",
    substrate: "Substrate"
  };

  const getIcon = (shape) => {
    switch (shape) {
      case 'bar': return <FontAwesomeIcon icon={faChartSimple} />;
      case 'cylinder': return <FontAwesomeIcon icon={faPrescriptionBottle} />;
      case 'circular': return <FontAwesomeIcon icon={faCircle} />;
      case 'circularRing': return <FontAwesomeIcon icon={faRing} />;
      default: return null;
    }
  };

  return (
    <div className="form-data-display">
      {formData.activeMainTab && <h3>{tabNames[formData.activeMainTab] || formData.activeMainTab}</h3>}
      {formData.activeSubTab && (
        <h4>
          {tabNames[formData.activeSubTab] || formData.activeSubTab}
          {formData.activeSubTab === 'geometrySelection' && formData.activeGeometryShape && (
            <span>&nbsp; {getIcon(formData.activeGeometryShape)}&nbsp;{formData.activeGeometryShape}</span>
          )}
        </h4>
      )}
      {formData.activeMaterialType && <h4>{formData.activeMaterialType}</h4>}
      <table>
        <thead>
          <tr>
            <th>Geometry</th>
            <th>Value</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(formData).map(([key, value]) => {
            if (['height', 'width', 'length', 'period', 'n', 'k', 'lambda'].includes(key) && value !== '') {
              return (
                <tr key={key}>
                  <td>{key.charAt(0).toUpperCase() + key.slice(1)}</td>
                  <td>{value}</td>
                </tr>
              );
            }
            return null;
          })}
        </tbody>
      </table>
    </div>
  );
};


const App = () => {
  const [fileContent, setFileContent] = useState(null);
  const [resultContent, setResultContent] = useState(null);
  const [showTerminal, setShowTerminal] = useState(false);
  const [terminalHeight, setTerminalHeight] = useState(300);
  const [leftPanelWidth, setLeftPanelWidth] = useState(300);
  const [activeTab, setActiveTab] = useState(null);
  const [formData, setFormData] = useState({});
  const [selectedShape, setSelectedShape] = useState('');
  const [dimensions, setDimensions] = useState({ width: '', length: '', height: '' });
  const [isFullScreen, setIsFullScreen] = useState(false); 
  const [shapes, setShapes] = useState([]);



  console.log('Rendering App component');

  const toggleTerminal = () => {
    setShowTerminal(!showTerminal);
    console.log('Toggled Terminal:', !showTerminal);
  };

  const handleFileUpload = (content) => {
    setFileContent(content);
    setResultContent(null);
    console.log('File uploaded:', content);
    if (activeTab === 'result') {
      setResultContent(content);
      console.log('Set result content after file upload:', content);
    }
  };
  


  const resetState = () => {
    setIsFullScreen(false);
    setResultContent(null);
    setFormData({});
    setSelectedShape(null);
  };


  const handleGraphPredictionModel1 = (content) => {
    console.log('Received Model 1 prediction content:', content);
    setResultContent(null);
    setActiveTab('result');
    setResultContent({
        type: 'model1Prediction', 
        plot_url: content.plot_url,
        prediction: content.prediction,
    });
    setActiveTab('result');
  };

  const handleGenerateGraphs = (content) => {
    console.log('Received graph content:', content);
    setResultContent(null);
    setActiveTab('result');
    setResultContent(prevContent => ({
        ...prevContent,
        type: 'graphPrediction',
        plot_url: content.plot_url, 
        polar_plot_url: content.polar_plot_url,
    }));
    setActiveTab('result');
  };

  const handleGraphPredictionModel2 = (content) => {
    console.log('Received inverse model prediction content:', content);
    setResultContent(null);
    setResultContent(prevContent => ({
        ...prevContent,
        type: 'model2Prediction',
        prediction_plot_url: content.prediction_plot_url,
        prediction: content.inversePrediction,
    }));
    setActiveTab('result');
  };


  const handleDimensionChange = useCallback((dimensionType, value) => {
    console.log(`Dimension change: ${dimensionType} = ${value}`);
    setDimensions((prevDimensions) => {
      const newDimensions = {
        ...prevDimensions,
        [dimensionType]: value,
      };
      console.log('New dimensions:', newDimensions);
      if (selectedShape) {
        updateResultContent(selectedShape, newDimensions);
      }
      return newDimensions;
    });
  }, [selectedShape]);
  
  const handleShapeSelect = useCallback((shape) => {
    console.log(`Shape selected: ${shape}`);
    setSelectedShape(shape);
    updateResultContent(shape, dimensions);
    setIsFullScreen(true);
    setActiveTab('result');
  }, [dimensions]);

  const handleTabChange = (tab) => {
    console.log(`Tab changed to: ${tab}`);
    if (tab === 'simulationModeling' && activeTab === 'result') {
      window.location.reload();
    } else {
      setActiveTab(tab);
      setResultContent(null);
      setIsFullScreen(false);
      setSelectedShape('');
    }
  };

  const updateResultContent = (shape, dims) => {
    console.log('Updating result content:', shape, dims);
    setResultContent({
      type: 'shape',
      shapeType: shape,
      width: parseFloat(dims.width) || 2,
      height: parseFloat(dims.height) || 2,
      depth: parseFloat(dims.length) || 2,
    });
  };

  const handleFormDataSubmit = (data) => {
    console.log('Form data submitted:', data);
    setFormData(data);
    if (data.selectedShape && data.dimensions) {
      updateResultContent(data.selectedShape, data.dimensions);
    }
  };

  const handleShapeDrop = useCallback((shape) => {
    console.log(`Shape dropped: ${shape}`);
    setSelectedShape(shape);
    setIsFullScreen(true);
    setActiveTab('result');
    updateResultContent(shape, dimensions);
  }, [dimensions]);

  
  useEffect(() => {
    console.log('Current state:', {
      selectedShape,
      dimensions,
      resultContent,
      activeTab
    });
  }, [selectedShape, dimensions, resultContent, activeTab]);

  return (
    <DndProvider backend={HTML5Backend}>
      <div className={`app ${isFullScreen ? 'full-screen' : ''}`}>
        <AdvancedNavbar
          onTerminalToggle={toggleTerminal}
          onFileUpload={handleFileUpload}
          handleGraphPredictionModel1={handleGraphPredictionModel1}
          handleGraphPredictionModel2={handleGraphPredictionModel2}
          handleGenerateGraphs={handleGenerateGraphs}
          onTabChange={handleTabChange}
          onFormDataSubmit={handleFormDataSubmit}
          onShapeSelect={handleShapeSelect}
          onDimensionsChange={handleDimensionChange}
          dimensions={dimensions}
        />

        <div className="main">
          {!isFullScreen && (
            <ResizableBox
              width={leftPanelWidth}
              height={Infinity}
              minConstraints={[100, Infinity]}
              maxConstraints={[400, Infinity]}
              onResize={(e, data) => {
                setLeftPanelWidth(data.size.width);
              }}
              handle={<div className="resize-handle-x" />}
              axis="x"
            >
              <FormDataDisplay formData={formData} />
            </ResizableBox>
          )}

          <ContentArea 
            content={activeTab === 'result' ? resultContent : fileContent}
            onShapeDrop={handleShapeDrop}
            dimensions={dimensions}
          />
        </div>

        {showTerminal && (
          <ResizableBox
            width={Infinity}
            height={terminalHeight}
            minConstraints={[100, Infinity]}
            maxConstraints={[400, Infinity]}
            onResize={(e, data) => {
              setTerminalHeight(data.size.height);
            }}
            handle={<div className="resize-handle-y" />}
            axis="y"
          >
            <Terminal onClose={() => setShowTerminal(false)} />
          </ResizableBox>
        )}
      </div>
    </DndProvider>
  );
};

export default App;