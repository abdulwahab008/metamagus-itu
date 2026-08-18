const { app, BrowserWindow, nativeImage, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { Menu } = require('electron');
const { exec } = require('child_process');

let mainWindow;

async function createWindow() {
  const isDev = await import('electron-is-dev'); 
  const iconPath = path.join(__dirname, '../public/Meta.ico');
const iconPath1 = path.join(__dirname,"../public/favicon.ico" )
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    title: "MetaMagus",
    icon: iconPath,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true,
    },
  });

  // Load the URL
  mainWindow.loadURL(
    isDev.default
      ? 'http://localhost:3000'
      : `file://${path.join(__dirname, '../public/index.html')}`
  );

 
  mainWindow.setOverlayIcon(nativeImage.createFromPath(iconPath1), 'Description for overlay');
  mainWindow.once('focus', () => mainWindow.flashFrame(false));
  mainWindow.flashFrame(true);

  // Handle window close event
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Set up the application menu
const template = [
  {
    label: 'File',
    submenu: [
      { role: 'new' },
      { role: 'open' },
      { role: 'save' },
      { role: 'close' }
    ]
  },
  {
    label: 'Edit',
    submenu: [
      { role: 'undo' },
      { role: 'redo' },
      { type: 'separator' },
      { role: 'cut' },
      { role: 'copy' },
      { role: 'paste' }
    ]
  },
  {
    label: 'View',
    submenu: [
      { role: 'reload' },
      { role: 'forcereload' },
      { role: 'toggledevtools' },
      { type: 'separator' },
      { role: 'resetzoom' },
      { role: 'zoomin' },
      { role: 'zoomout' }
    ]
  },
  {
    label: 'Window',
    submenu: [
      { role: 'minimize' },
      { role: 'zoom' },
      { type: 'separator' },
      { role: 'close' }
    ]
  },
  {
    label: 'Help',
    submenu: [
      {
        label: 'Learn More',
        click: async () => {
          const { shell } = require('electron');
          await shell.openExternal('https://electronjs.org');
        }
      }
    ]
  },
  {
    label: 'Design',  
    submenu: [
      {
        label: 'New Design',
        click: () => {
          console.log('New Design Clicked');
        }
      }
    ]
  }
];

const menu = Menu.buildFromTemplate(template);
Menu.setApplicationMenu(menu);

app.on('ready', createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// IPC handlers
ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
  });
  return result.filePaths;
});

ipcMain.handle('open-file-dialog', async (event) => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [{ name: 'CSV', extensions: ['csv'] }]
  });
  if (!result.canceled) {
    return result.filePaths[0];
  }
  return null;
});

ipcMain.handle('read-dir', async (event, dirPath) => {
  const files = fs.readdirSync(dirPath).map(fileName => {
    const filePath = path.join(dirPath, fileName);
    const isDirectory = fs.statSync(filePath).isDirectory();
    return { name: fileName, isDirectory };
  });
  return files;
});

ipcMain.handle('read-file', async (event, filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  if (['.jpg', '.jpeg', '.png', '.gif'].includes(ext)) {
    const image = fs.readFileSync(filePath).toString('base64');
    return { type: 'image', content: `data:image/${ext.slice(1)};base64,${image}` };
  } else {
    const content = fs.readFileSync(filePath, 'utf-8');
    return { type: 'text', content };
  }
});

ipcMain.handle('run-command', async (event, command) => {
  return new Promise((resolve, reject) => {
    exec(command, (error, stdout, stderr) => {
      if (error) {
        resolve({ stdout: null, stderr: error.message });
      } else if (stderr) {
        resolve({ stdout: null, stderr: stderr });
      } else {
        resolve({ stdout: stdout, stderr: null });
      }
    });
  });
});
