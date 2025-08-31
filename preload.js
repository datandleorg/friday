const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Send messages to main process
  sendMessage: (message) => ipcRenderer.send('message', message),
  
  // Receive messages from main process
  onMessage: (callback) => {
    ipcRenderer.on('message', callback);
  },
  
  // Get app version
  getAppVersion: () => process.versions.app,
  
  // Get platform info
  getPlatform: () => process.platform,
  
  // Get OpenAI API key from environment
      getOpenAIApiKey: () => {
        console.log('🔑 Preload: Getting OpenAI API key...');
        // Get from command line arguments passed by main process
        const args = process.argv;
        const apiKeyArg = args.find(arg => arg.startsWith('--openai-api-key='));
        const key = apiKeyArg ? apiKeyArg.split('=')[1] : null;
        console.log('🔑 Preload: API key found:', key ? 'Yes' : 'No');
        return key;
    },
  
  // Example of a simple API call
  getSystemInfo: () => ({
    platform: process.platform,
    arch: process.arch,
    version: process.versions.electron,
    nodeVersion: process.versions.node,
    chromeVersion: process.versions.chrome
  })
});

// Remove all listeners when the window is closed
window.addEventListener('beforeunload', () => {
  ipcRenderer.removeAllListeners('message');
});
