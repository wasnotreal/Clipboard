// Preload script - runs in renderer context before page loads
// Can expose safe APIs to the renderer process

const { contextBridge } = require('electron');

// Expose protected methods that allow the renderer process to use
// the APIs we define here
contextBridge.exposeInMainWorld('electronAPI', {
  // Add any APIs you want to expose to the renderer here
  platform: process.platform,
});
