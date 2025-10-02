import { contextBridge, ipcRenderer } from 'electron';

// Експортуємо безпечні API для renderer процесу
contextBridge.exposeInMainWorld('electronAPI', {
  // Методи для роботи з файловою системою
  openFile: () => ipcRenderer.invoke('open-file'),
  saveFile: (data: string) => ipcRenderer.invoke('save-file', data),
  
  // Методи для роботи з налаштуваннями
  getSettings: () => ipcRenderer.invoke('get-settings'),
  setSettings: (settings: any) => ipcRenderer.invoke('set-settings', settings),
  
  // Методи для роботи з сервером
  isServerRunning: () => ipcRenderer.invoke('is-server-running'),
  restartServer: () => ipcRenderer.invoke('restart-server'),
  
  // Події
  onServerStatusChange: (callback: (status: string) => void) => {
    ipcRenderer.on('server-status-change', (_, status) => callback(status));
  },
  
  // Видалення слухачів
  removeAllListeners: (channel: string) => {
    ipcRenderer.removeAllListeners(channel);
  }
});

// Типи для TypeScript
declare global {
  interface Window {
    electronAPI: {
      openFile: () => Promise<string>;
      saveFile: (data: string) => Promise<void>;
      getSettings: () => Promise<any>;
      setSettings: (settings: any) => Promise<void>;
      isServerRunning: () => Promise<boolean>;
      restartServer: () => Promise<void>;
      onServerStatusChange: (callback: (status: string) => void) => void;
      removeAllListeners: (channel: string) => void;
    };
  }
}
