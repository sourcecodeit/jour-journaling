const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  saveEntry: (entry) => ipcRenderer.invoke('save-entry', entry),
  loadEntries: (date) => ipcRenderer.invoke('load-entries', date),
  getAllDates: () => ipcRenderer.invoke('get-all-dates'),
  getConfig: () => ipcRenderer.invoke('get-config'),
  setPassword: (password) => ipcRenderer.invoke('set-password', password),
  verifyPassword: (password) => ipcRenderer.invoke('verify-password', password),
  askAiAssistant: (text) => ipcRenderer.invoke('ask-ai-assistant', text),
  changeDataDirectory: () => ipcRenderer.invoke('change-data-directory'),
  getDataDirectory: () => ipcRenderer.invoke('get-data-directory')
});
