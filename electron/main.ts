import { app, BrowserWindow, Menu, shell } from 'electron';
import * as path from 'path';
import { spawn, ChildProcess } from 'child_process';

let mainWindow: BrowserWindow;
let serverProcess: ChildProcess | null = null;

const isDev = process.env.NODE_ENV === 'development';

function createWindow(): void {
  // Створюємо головне вікно
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, '../assets/icon.png'), // Додайте іконку якщо є
    titleBarStyle: 'default',
    show: false
  });

  // Завантажуємо додаток
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../client/dist/index.html'));
  }

  // Показуємо вікно коли готове
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Обробка зовнішніх посилань
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null as any;
  });
}

function startServer(): void {
  if (serverProcess) {
    return;
  }

  const serverPath = isDev 
    ? path.join(__dirname, '../server/src/index.ts')
    : path.join(__dirname, '../server/dist/index.js');

  const serverCwd = path.join(__dirname, '../server');

  if (isDev) {
    // В режимі розробки використовуємо tsx
    serverProcess = spawn('npx', ['tsx', serverPath], {
      cwd: serverCwd,
      stdio: 'inherit',
      env: { ...process.env, NODE_ENV: 'development' }
    });
  } else {
    // В продакшені запускаємо скомпільований JavaScript
    serverProcess = spawn('node', [serverPath], {
      cwd: serverCwd,
      stdio: 'inherit',
      env: { ...process.env, NODE_ENV: 'production' }
    });
  }

  serverProcess.on('error', (error) => {
    console.error('Server process error:', error);
  });

  serverProcess.on('exit', (code) => {
    console.log(`Server process exited with code ${code}`);
    serverProcess = null;
  });

  // Чекаємо поки сервер запуститься
  setTimeout(() => {
    console.log('Server should be running now');
  }, 3000);
}

function stopServer(): void {
  if (serverProcess) {
    serverProcess.kill();
    serverProcess = null;
  }
}

// Обробники подій додатку
app.whenReady().then(() => {
  startServer();
  
  // Чекаємо трохи щоб сервер запустився
  setTimeout(() => {
    createWindow();
  }, 2000);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  stopServer();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  stopServer();
});

// Створюємо меню
const template: Electron.MenuItemConstructorOptions[] = [
  {
    label: 'File',
    submenu: [
      {
        label: 'New',
        accelerator: 'CmdOrCtrl+N',
        click: () => {
          // Логіка для створення нового матеріалу
        }
      },
      {
        label: 'Open',
        accelerator: 'CmdOrCtrl+O',
        click: () => {
          // Логіка для відкриття файлу
        }
      },
      { type: 'separator' },
      {
        label: 'Exit',
        accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
        click: () => {
          app.quit();
        }
      }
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
      { role: 'forceReload' },
      { role: 'toggleDevTools' },
      { type: 'separator' },
      { role: 'resetZoom' },
      { role: 'zoomIn' },
      { role: 'zoomOut' },
      { type: 'separator' },
      { role: 'togglefullscreen' }
    ]
  },
  {
    label: 'Window',
    submenu: [
      { role: 'minimize' },
      { role: 'close' }
    ]
  }
];

if (process.platform === 'darwin') {
  template.unshift({
    label: app.getName(),
    submenu: [
      { role: 'about' },
      { type: 'separator' },
      { role: 'services' },
      { type: 'separator' },
      { role: 'hide' },
      { role: 'hideOthers' },
      { role: 'unhide' },
      { type: 'separator' },
      { role: 'quit' }
    ]
  });
}

const menu = Menu.buildFromTemplate(template);
Menu.setApplicationMenu(menu);
