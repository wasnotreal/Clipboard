const { app, BrowserWindow, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow = null;
let tray = null;
let serverProcess = null;
let watcherProcess = null;

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

// Start backend server
function startServer() {
  const serverPath = path.join(__dirname, '..', 'server', 'index.ts');
  serverProcess = spawn('npx', ['tsx', serverPath], {
    cwd: path.join(__dirname, '..'),
    stdio: 'inherit',
    shell: true
  });
  
  serverProcess.on('error', (err) => {
    console.error('Server process error:', err);
  });
}

// Start clipboard watcher
function startWatcher() {
  const watcherPath = path.join(__dirname, '..', 'watcher', 'index.ts');
  watcherProcess = spawn('npx', ['tsx', watcherPath], {
    cwd: path.join(__dirname, '..'),
    stdio: 'inherit',
    shell: true
  });
  
  watcherProcess.on('error', (err) => {
    console.error('Watcher process error:', err);
  });
}

function createWindow() {
  // Create a small, compact window (panel-style)
  mainWindow = new BrowserWindow({
    width: 600,
    height: 500,
    minWidth: 350,
    minHeight: 250,
    frame: true,
    titleBarStyle: 'default',
    backgroundColor: '#1a1a1a',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    show: false, // Don't show until ready
  });

  // Load the app
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools(); // Open dev tools in dev mode
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Handle window close - minimize to tray instead
  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

function createTray() {
  // Load the paperclip icon for the system tray
  const iconPath = path.join(__dirname, 'assets', 'tray-icon.png');
  let icon;
  
  try {
    icon = nativeImage.createFromPath(iconPath);
    if (!icon || icon.isEmpty()) {
      throw new Error('Icon is empty');
    }
  } catch (error) {
    console.error('Failed to load tray icon:', error);
    // Fallback to a simple icon
    icon = nativeImage.createEmpty();
  }
  
  tray = new Tray(icon);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show Clipboard',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        }
      }
    },
    {
      label: 'Hide',
      click: () => {
        if (mainWindow) {
          mainWindow.hide();
        }
      }
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        app.isQuitting = true;
        app.quit();
      }
    }
  ]);

  tray.setToolTip('Clipboard Manager');
  tray.setContextMenu(contextMenu);
  
  // Double-click to show/hide
  tray.on('double-click', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        mainWindow.show();
        mainWindow.focus();
      }
    }
  });
}

app.whenReady().then(() => {
  // Start backend services (only if not already running)
  if (isDev) {
    // In dev mode, assume server/watcher might be running separately
    // Try to start them anyway - they'll fail gracefully if already running
    startServer();
    startWatcher();
  } else {
    // In production, always start them
    startServer();
    startWatcher();
  }
  
  // Wait a bit for server to start
  setTimeout(() => {
    createWindow();
    createTray();
  }, isDev ? 1000 : 2000);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    } else if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
  });
});

app.on('window-all-closed', () => {
  // Don't quit on macOS - keep running in tray
  if (process.platform !== 'darwin') {
    // On Linux/Windows, we keep running in tray
  }
});

app.on('before-quit', () => {
  app.isQuitting = true;
  
  // Kill backend processes
  if (serverProcess) {
    serverProcess.kill();
  }
  if (watcherProcess) {
    watcherProcess.kill();
  }
});
