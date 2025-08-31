const { app, BrowserWindow } = require('electron');
require('dotenv').config();
const path = require('path');

// Keep a global reference of the window object
let mainWindow;

function createWindow() {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js'),
      additionalArguments: [`--openai-api-key=${process.env.OPENAI_API_KEY || ''}`],
      // Enable Web Speech API and other required features
      webSecurity: false, // Disable for development to allow microphone access
      allowRunningInsecureContent: true,
      experimentalFeatures: true,
      // Enable speech recognition and media access
      enableWebContents: true,
      // Additional permissions for microphone
      permissions: ['microphone', 'media']
    },
    titleBarStyle: 'hiddenInset', // Clean macOS title bar
    show: false, // Don't show until ready
    backgroundColor: '#000000', // Match the app's dark theme
    resizable: true,
    fullscreenable: true
  });

  // Load the index.html file
  mainWindow.loadFile('index.html');

  // Show window when ready to prevent visual flash
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    
    // Focus the window
    mainWindow.focus();
  });

  // Open DevTools in development
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }

  // Emitted when the window is closed
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// This method will be called when Electron has finished initialization
app.whenReady().then(() => {
  // Enable Web Speech API and other required features
  app.commandLine.appendSwitch('--enable-speech-api');
  app.commandLine.appendSwitch('--enable-speech-synthesis');
  app.commandLine.appendSwitch('--enable-speech-recognition');
  app.commandLine.appendSwitch('--enable-speech-dispatcher');
  app.commandLine.appendSwitch('--enable-speech-synthesis-api');
  app.commandLine.appendSwitch('--enable-speech-recognition-api');
  
  // Enable microphone and media access
  app.commandLine.appendSwitch('--use-fake-ui-for-media-stream');
  app.commandLine.appendSwitch('--allow-running-insecure-content');
  app.commandLine.appendSwitch('--disable-web-security');
  app.commandLine.appendSwitch('--disable-features', 'VizDisplayCompositor');
  app.commandLine.appendSwitch('--enable-features', 'SpeechRecognition,SpeechSynthesis,MediaDevices');
  
  createWindow();

  app.on('activate', () => {
    // On macOS it's common to re-create a window when the dock icon is clicked
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

  // Security: Prevent new window creation
  app.on('web-contents-created', (event, contents) => {
    contents.on('new-window', (event, navigationUrl) => {
      event.preventDefault();
    });
    
    // Enable permissions for Web Speech API
    contents.session.setPermissionRequestHandler((webContents, permission, callback) => {
      const allowedPermissions = ['microphone', 'speech-recognition', 'media'];
      if (allowedPermissions.includes(permission)) {
        console.log(`✅ Permission granted: ${permission}`);
        callback(true); // Allow microphone and speech recognition
      } else {
        console.log(`❌ Permission denied: ${permission}`);
        callback(false); // Deny other permissions
      }
    });
    
    // Set default permissions for microphone
    contents.session.setPermissionCheckHandler((webContents, permission, requestingOrigin) => {
      if (permission === 'microphone' || permission === 'media') {
        return true;
      }
      return false;
    });
  });
