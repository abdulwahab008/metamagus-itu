import React, {useState, useEffect } from 'react';
import './AdvancedNavbar.css';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCube, faPlay, faBars, faChartSimple, faPrescriptionBottle, faFolderTree, faCircle, faEye, faRing, faUpload, faTerminal, faRuler, faFileUpload, faFlask, faShapes, faSwatchbook } from '@fortawesome/free-solid-svg-icons';
import ThreeJSViewer from './ThreeJSViewer';
import DraggableShapeItem from './DraggableShapeItem';




const AdvancedNavbar = ({ onTerminalToggle, onFileUpload, handleGraphPredictionModel1,handleGraphPredictionModel2,handleGenerateGraphs, onFormDataSubmit, onDimensionsChange, onShapeSelect, dimensions}) => {
  const [activeMainTab, setActiveMainTab] = useState('');
  const [activeSubTab, setActiveSubTab] = useState('');
  const [activeMaterialType, setActiveMaterialType] = useState('');
  const [activeResonatorMaterial, setActiveResonatorMaterial] = useState('');
  const [activeGeometryShape, setActiveGeometryShape] = useState('');
  const [activeResultOption, setActiveResultOption] = useState('');
  const [showStructureDesignRow, setShowStructureDesignRow] = useState(false);
  const [formData, setFormData] = useState({
    height: '',
    width: '',
    length: '',
    period: '',
    n: '',
    k: '',
    lambda: ''
  });
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [graphsGenerated, setGraphsGenerated] = useState(false);
  const [isPredictionLoading, setIsPredictionLoading] = useState(false);
  const [predictionComplete, setPredictionComplete] = useState(false);
  const [resultContent, setResultContent] = useState(null);
  const [activeTab, setActiveTab] = useState('');

  
  const [selectedShape, setSelectedShape] = useState('');
  const shapeOptions = ['cube', 'sphere', 'cylinder', 'torus', 'cone', 'octahedron','dodecahedron','tetrahedron','icosahedron'];
  const [selectedDimension, setSelectedDimension] = useState('dim');

  useEffect(() => {
    if (selectedShape) {
      onShapeSelect(selectedShape, dimensions);
    }
  }, [dimensions, selectedShape, onShapeSelect]);


  useEffect(() => {
    onFormDataSubmit({
      activeMainTab,
      activeSubTab,
      activeMaterialType,
      activeGeometryShape,
      selectedShape,
      dimensions,
      ...formData
    });
  }, [activeMainTab, activeSubTab, activeMaterialType, activeGeometryShape,activeResonatorMaterial, formData, selectedShape, dimensions,]);



  const handleMainTabClick = (tab) => {
    if (tab === 'simulationModeling' && activeMainTab === 'result') {
     
    } else {
      setActiveMainTab(tab);
      setActiveSubTab('');
      setActiveGeometryShape('');
      setActiveMaterialType('');
      setActiveResonatorMaterial('');
      setActiveResultOption('');
    }
    if (tab === 'structureDesign') {
      setShowStructureDesignRow(!showStructureDesignRow);
    } else {
      setShowStructureDesignRow(false);
    }
  };

  const handleSubTabClick = (tab) => {
    setActiveSubTab(tab);
    setActiveGeometryShape('');
    setActiveResonatorMaterial('');
    setActiveMaterialType('');
  };

  const handleDimensionSelect = (dimension) => {
    setSelectedDimension(dimension);
  };

  const handleDimensionChange = (type, value) => {
    const updatedDimensions = {
      ...dimensions,
      [type]: value,
    };
    onDimensionsChange(type, value);
  };

  const handleShapeSelect = (shape) => {
    onShapeSelect(shape);
  };

  const handleMaterialTypeClick = (type) => {
    setActiveMaterialType(type);
    setActiveResonatorMaterial('');
  };
  const handleResonatorMaterialClick = (material) => {
    setActiveResonatorMaterial(material);
  };
  const handleGeometryShapeClick = (shape) => {
    setActiveGeometryShape(shape);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setErrorMessage('');  
  };




  
  const handleFileUpload = async () => {
    if (!file) return;

    setIsLoading(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
     
      const axiosResponse = await axios.post('http://127.0.0.1:5000/upload', formData);
      const imageDataUrl = `data:image/png;base64,${axiosResponse.data.img_data}`;
      onFileUpload({ type: 'image', content: imageDataUrl, isBinary: axiosResponse.data.is_binary });
      setActiveMainTab('result'); 
    } catch (error) {
      console.error('Error uploading file:', error.response ? error.response.data : error.message);
    } finally {
      setIsLoading(false);
    }
  };



  const handlePredict = async () => {
    setIsLoading(true);
    console.log('Form Data:', formData);
    try {
        const form = new FormData();
        Object.keys(formData).forEach(key => {
            form.append(key, formData[key]);
        });

       
        for (let [key, value] of form.entries()) {
            console.log(`${key}: ${value}`);
        }

        const response = await axios.post('http://127.0.0.1:5000/predict', form);
        console.log('Prediction Response:', response.data);

        handleGraphPredictionModel1({
            type: 'graph',
            plot_url: response.data.plot_url,
            prediction: response.data.prediction
        });

        onFormDataSubmit(formData);  
        setActiveMainTab('result');
    } catch (error) {
        console.error('Error during prediction:', error);
        if (error.response && error.response.data) {
            console.error('Error details:', error.response.data);
        }
    } finally {
        setIsLoading(false);
    }
  };





  const generateGraphs = async (uploadedFile) => {
    if (!uploadedFile) return;

    setIsLoading(true);

    const formData = new FormData();
    formData.append('file', uploadedFile);

    try {
        const graphResponse = await axios.post('http://127.0.0.1:5000/csv_graph', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });

        if (graphResponse.status !== 200) {
            setErrorMessage(graphResponse.data.error || 'An error occurred while generating the graphs.');
            return;
        }

        const graphData = graphResponse.data;
        console.log('CSV Graph data received:', graphData);

        const resultContent = {
            type: 'model2prediction',
            plot_url: graphData.plot_url,
            polar_plot_url: graphData.polar_plot_url,
        };

        handleGenerateGraphs(resultContent);

    } catch (error) {
        console.error('Error during CSV processing:', error.message);
        setErrorMessage('error');
    } finally {
        setIsLoading(false);
    }
};




const handlePredictInverse = async (uploadedFile) => {
  if (!uploadedFile) return;

  setIsLoading(true);

  const form = new FormData();
  form.append('file', uploadedFile);
  form.append('n', formData.n); 
  form.append('k', formData.k); 
  form.append('lambda', formData.lambda); 

  try {
      const predictionResponse = await axios.post('http://127.0.0.1:5000/predict_inverse', form, {
          headers: {
              'Content-Type': 'multipart/form-data',
          },
      });

      if (predictionResponse.status !== 200) {
          setErrorMessage(predictionResponse.data.error || 'An error occurred during prediction.');
          return;
      }

      const predictionData = predictionResponse.data;
      console.log('Prediction data received:', predictionData);

      const resultContent = {
          type: 'model2Prediction',
          inversePrediction: predictionData.prediction,
          prediction_plot_url: predictionData.graph,
      };

      handleGraphPredictionModel2(resultContent);

      setActiveMainTab('result');
      setActiveTab('result');

  } catch (error) {
      console.error('Error during prediction:', error.message);
      setErrorMessage('Error occurred during prediction.');
  } finally {
      setIsLoading(false);
  }
};




  return (
    <div className="advanced-navbar">
    <div className="main-tabs">
      <div className="brand">
        <img src={`${process.env.PUBLIC_URL}/META.ico`} alt="" className="brand-logo" />
        <div className="brand-text">
          <span className="brand-name">MetaMagus</span>
          <span className="brand-tagline">Metasurface Design Studio</span>
        </div>
      </div>
      <button 
        onClick={() => handleMainTabClick('structureModeling')}
        className={activeMainTab === 'structureModeling' ? 'active' : ''}
      >
        <FontAwesomeIcon icon={faFolderTree} />&nbsp;&nbsp; Structure Modeling
      </button>
      <button
          onClick={() => handleMainTabClick('simulationModeling')}
          className={activeMainTab === 'simulationModeling' ? 'active' : ''}
        >
          <FontAwesomeIcon icon={faPlay} />&nbsp;&nbsp;Simulation Modeling
        </button>
      <button 
        onClick={() => handleMainTabClick('structureDesign')}
        className={activeMainTab === 'structureDesign' ? 'active' : ''}
      >
        <FontAwesomeIcon icon={faShapes} />&nbsp;&nbsp; Structure Design
      </button>
      <button 
        onClick={() => handleMainTabClick('result')}
        className={activeMainTab === 'result' ? 'active' : ''}
      >
        <FontAwesomeIcon icon={faRuler} />&nbsp;&nbsp;Result
      </button>
      <button onClick={() => handleMainTabClick('view')}><FontAwesomeIcon icon={faEye} />&nbsp;&nbsp;View</button>
      <button className="terminal-toggle" onClick={onTerminalToggle}><FontAwesomeIcon icon={faTerminal} />&nbsp;&nbsp;Terminal</button>
    </div>

      {activeMainTab === 'structureModeling' && (
        <div className="sub-tabs">
          <button 
            onClick={() => handleSubTabClick('geometrySelection')}
            className={activeSubTab === 'geometrySelection' ? 'active' : ''}
          >
            <FontAwesomeIcon icon={faCube} />&nbsp;&nbsp;Geometry Selection
          </button>
          <button 
            onClick={() => handleSubTabClick('materialType')}
            className={activeSubTab === 'materialType' ? 'active' : ''}
          >
            <FontAwesomeIcon icon={faFlask} />&nbsp;&nbsp; Material Type
          </button>
          <button 
            onClick={() => handleSubTabClick('operatingWavelength')}
            className={activeSubTab === 'operatingWavelength' ? 'active' : ''}
          >
           <FontAwesomeIcon icon={faRuler} />&nbsp;&nbsp;  Operating Wavelength
          </button>
          <input type="file" accept="image/*" onChange={handleFileChange} />
          <button className="upload-csv" onClick={handleFileUpload}>
          <FontAwesomeIcon icon={faFileUpload} />&nbsp;&nbsp; {file ? 'Predict Absorption Model' : 'Upload Image'}
          </button>
          {isLoading && <p className="loading-animation">Predicting...</p>}
        </div>
      )}


{activeMainTab === 'simulationModeling' && (
        <div className="sub-tabs">
          <button
            onClick={() => handleSubTabClick('shapeSelection')}
            className={activeSubTab === 'shapeSelection' ? 'active' : ''}
          >
            <FontAwesomeIcon icon={faCube} />&nbsp;&nbsp;Shape Selection
          </button>
        </div>
      )}


{activeMainTab === 'structureDesign' && (
    <div className="sub-tabs">
      <button 
        onClick={() => handleSubTabClick('geometrySelection')}
        className={activeSubTab === 'geometrySelection' ? 'active' : ''}
      >
        <FontAwesomeIcon icon={faCube} />&nbsp;&nbsp; Geometry Selection
      </button>
      <button 
        onClick={() => handleSubTabClick('materialType')}
        className={activeSubTab === 'materialType' ? 'active' : ''}
      >
        <FontAwesomeIcon icon={faFlask} />&nbsp;&nbsp; Material Selection
      </button>
      <button 
        onClick={() => handleSubTabClick('operatingWavelength')}
        className={activeSubTab === 'operatingWavelength' ? 'active' : ''}
      >
        <FontAwesomeIcon icon={faRuler} />&nbsp;&nbsp; Operating Wavelength
      </button>
    </div>
  )}



{activeSubTab === 'geometrySelection' &&(
    <div className="tertiary-tabs">
      <button 
        onClick={() => handleGeometryShapeClick('bar')}
        className={activeGeometryShape === 'bar' ? 'active' : ''}
      >
        <FontAwesomeIcon icon={faChartSimple} />&nbsp;&nbsp; Bar
      </button>
      <button 
        onClick={() => handleGeometryShapeClick('cylinder')}
        className={activeGeometryShape === 'cylinder' ? 'active' : ''}
      >
        <FontAwesomeIcon icon={faPrescriptionBottle}/>&nbsp;&nbsp; Cylinder
      </button>
      <button 
        onClick={() => handleGeometryShapeClick('circular')}
        className={activeGeometryShape === 'circular' ? 'active' : ''}
      >
        <FontAwesomeIcon icon={faCircle} />&nbsp;&nbsp; Circular
      </button>
      <button 
        onClick={() => handleGeometryShapeClick('circularRing')}
        className={activeGeometryShape === 'circularRing' ? 'active' : ''}
      >
        <FontAwesomeIcon icon={faRing}/>&nbsp;&nbsp; Circular Ring
      </button>
      <button 
        onClick={() => handleGeometryShapeClick('other')}
        className={activeGeometryShape === 'other' ? 'active' : ''}
      >
        <FontAwesomeIcon icon={faShapes}/>&nbsp;&nbsp; Other
      </button>
       {activeMainTab === 'structureModeling' && (
      <button 
        className="predict-button"
        onClick={handlePredict}
      >
        <FontAwesomeIcon icon={faSwatchbook}/> &nbsp;&nbsp;{file ? 'Predict Transmission Model' : 'Enter Geometrical Parameters'}
      </button>
    )}
    </div>
  )}





      {activeGeometryShape === 'bar' && activeMainTab !== 'structureDesign' && (
        <div className="input-fields">
          <div className="input-group">
            <label>Height:</label>
            <input type="number" name="height" value={formData.height} onChange={handleInputChange} placeholder="Enter height in nm" />
          
          
            <label>Width:</label>
            <input type="number" name="width" value={formData.width} onChange={handleInputChange} placeholder="Enter width in nm" />
         
          
            <label>Length:</label>
            <input type="number" name="length" value={formData.length} onChange={handleInputChange} placeholder="Enter length in nm" />
          
            <label>Period:</label>
            <input type="number" name="period" value={formData.period} onChange={handleInputChange} placeholder="Enter period in nm" />
          </div>
        </div>
      )}


{activeSubTab === 'shapeSelection' && (
        <div className="tertiary-tabs">
          <div className="dimension-selection">
            <label>Dimension: </label>
            <select onChange={(e) => handleDimensionSelect(e.target.value)} value={selectedDimension}>
              <option value="dim">dim</option>
              <option value="cm">(cm)</option>
              <option value="nm">(nm)</option>
            </select>&nbsp;
          </div>
          
          {selectedDimension && (
            <div className="dimension-inputs">
              <label>Width: </label>
              <input
                type="number"
                onChange={(e) => handleDimensionChange('width', e.target.value)}
                value={dimensions.width}
              />&nbsp;
              <label>Length: </label>
              <input
                type="number"
                onChange={(e) => handleDimensionChange('length', e.target.value)}
                value={dimensions.length}
              />&nbsp;
              <label>Height: </label>
              <input
                type="number"
                onChange={(e) => handleDimensionChange('height', e.target.value)}
                value={dimensions.height}
              />&nbsp;
            </div>
          )}
          
          <div className="shape-selection">
            <label>Shape: </label>
            <div className="shape-options">
              {shapeOptions.map((shape) => (
                <DraggableShapeItem key={shape} shape={shape} onSelect={() => handleShapeSelect(shape)} />
              ))}
            </div>
          </div>
        </div>
      )}



      {activeGeometryShape === 'other' && (
        <div className="input-fields">
          <input type="file" accept="image/*" onChange={handleFileChange} />
          <button className="upload-csv" onClick={handleFileUpload}>
            Upload Customized Geometry
          </button>
        </div>
      )}




{(activeMainTab === 'structureModeling' || activeMainTab === 'structureDesign') && activeSubTab === 'materialType' && !activeMaterialType && (
        <div className="tertiary-tabs">
          <button 
            onClick={() => handleMaterialTypeClick('resonator')}
            className={activeMaterialType === 'resonator' ? 'active' : ''}
          >
            Resonator Material
          </button>
          <button 
            onClick={() => handleMaterialTypeClick('substrate')}
            className={activeMaterialType === 'substrate' ? 'active' : ''}
          >
            Substrate
          </button>
        </div>
      )}

      {(activeMainTab === 'structureModeling' || activeMainTab === 'structureDesign') && activeMaterialType === 'resonator' && (
        <div className="tertiary-tabs">
          <button 
            onClick={() => handleResonatorMaterialClick('plasmonic')}
            className={activeResonatorMaterial === 'plasmonic' ? 'active' : ''}
          >
            Plasmonic Material
          </button>
          <button 
            onClick={() => handleResonatorMaterialClick('gain')}
            className={activeResonatorMaterial === 'gain' ? 'active' : ''}
          >
            Gain Material
          </button>
          <button 
            onClick={() => handleResonatorMaterialClick('dielectric')}
            className={activeResonatorMaterial === 'dielectric' ? 'active' : ''}
          >
            Dielectric Material
          </button>
        </div>
      )}

      {(activeMainTab === 'structureModeling' || activeMainTab === 'structureDesign') && activeMaterialType === 'resonator' && activeResonatorMaterial === 'dielectric'  && (
        <div className="input-fields">
          <div className="input-group">
            <label>n:</label>
            <input type="number" name="n" value={formData.n} onChange={handleInputChange} placeholder="Enter n in nm" />
       
            <label>k:</label>
            <input type="number" name="k" value={formData.k} onChange={handleInputChange} placeholder="Enter k in nm" />
       
            <label>λ:</label>
            <input type="number" name="lambda" value={formData.lambda} onChange={handleInputChange} placeholder="Enter λ in nm" />
          </div>
          {activeMainTab !== 'structureDesign' && (
      <button 
        className="predict-button"
        onClick={handlePredict}
      >
        <FontAwesomeIcon icon={faSwatchbook}/> &nbsp;&nbsp;{'Predict Transmission Model'}
      </button>
    )}
        </div>
      )}
{showStructureDesignRow && (
    <div className="input-groups">
        <h4>Upload a 2x8 Matrix CSV File</h4>
        <input 
            type="file" 
            accept=".csv" 
            onChange={async (event) => {
                const selectedFile = event.target.files[0];
                setFile(selectedFile); 
                if (selectedFile) {
                    setIsLoading(true);
                    try {
                        await generateGraphs(selectedFile);  
                        setGraphsGenerated(true); 
                    } catch (error) {
                        setErrorMessage('Error generating graphs.');
                        console.error('Graph generation error:', error);
                    } finally {
                        setIsLoading(false);
                    }
                }
            }} 
        />
        
       
        <h3>
            {isLoading ? 'Generating Graphs...' : graphsGenerated ? 'Graphs Loaded Successfully' : ''}
        </h3>
        
        
        {graphsGenerated && (
            <>
                <button
                    className='upload-csvfile'
                    onClick={async () => {
                        setIsPredictionLoading(true); 
                        try {
                            await handlePredictInverse(file); 
                            setPredictionComplete(true);  
                        } catch (error) {
                            setErrorMessage('Error processing inverse prediction.');
                            console.error('Prediction error:', error);
                        } finally {
                            setIsPredictionLoading(false); 
                        }
                    }}
                >
                    {isPredictionLoading ? 'Processing Inverse Prediction...' : 'predict inverse model'}
                </button>
                
                
            </>
        )}

        {errorMessage && <p className="error-message">{errorMessage}</p>}
    </div>
)}

{activeMainTab === 'result' && (
  <div className="sub-tabs">
  
    <button 
      onClick={() => setActiveResultOption('phase')}
      className={activeResultOption === 'phase' ? 'active' : ''}
    >
      Phase
    </button>
    <button 
      onClick={() => setActiveResultOption('amplitude')}
      className={activeResultOption === 'amplitude' ? 'active' : ''}
    >
      Amplitude
    </button>
  </div>
)}
 </div>
  );
};

export default AdvancedNavbar;
