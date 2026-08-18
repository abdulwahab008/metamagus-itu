import React, { useState, useEffect, useCallback } from 'react';
import Prism from 'prismjs';
import 'prismjs/themes/prism.css';

const isElectron = () => {
  return navigator.userAgent.toLowerCase().indexOf(' electron/') > -1;
};

const FileExplorer = ({ onFileSelect }) => {
  const [directory, setDirectory] = useState(null);
  const [files, setFiles] = useState([]);

  const selectFolder = async () => {
    if (isElectron()) {
      const { ipcRenderer } = window.require('electron');
      const result = await ipcRenderer.invoke('select-folder');
      if (result.length > 0) {
        setDirectory(result[0]);
        onFileSelect(null); 
      }
    }
  };

  const fetchFiles = useCallback(async () => {
    if (directory && isElectron()) {
      const { ipcRenderer } = window.require('electron');
      const result = await ipcRenderer.invoke('read-dir', directory);
      setFiles(result);
    }
  }, [directory]);

  useEffect(() => {
    fetchFiles();
  }, [directory, fetchFiles]);

  const handleFileClick = async (file) => {
    if (file.isDirectory) {
      const newPath = `${directory}/${file.name}`;
      setDirectory(newPath);
      onFileSelect(null);
    } else {
      if (isElectron()) {
        const { ipcRenderer } = window.require('electron');
        const result = await ipcRenderer.invoke('read-file', `${directory}/${file.name}`);
        onFileSelect(result);
      }
    }
  };

  return (
    <div className="file-explorer">
      <button onClick={selectFolder}>Select Folder</button>
      <ul>
        {files.map((file, index) => (
          <li key={index} onClick={() => handleFileClick(file)}>
            {file.name} {file.isDirectory ? '(Folder)' : '(File)'}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default FileExplorer;
