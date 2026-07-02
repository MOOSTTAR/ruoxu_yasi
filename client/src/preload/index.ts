import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  getVocabularyCategories: () => ipcRenderer.invoke('vocabulary:getCategories'),
  getWordsByCategory: (id: number) => ipcRenderer.invoke('vocabulary:getWordsByCategory', id),
  searchVocabulary: (q: string) => ipcRenderer.invoke('vocabulary:searchWords', q),
  getAllVocabulary: () => ipcRenderer.invoke('vocabulary:getAllWords'),
  getVocabularyStats: () => ipcRenderer.invoke('vocabulary:getStats'),
  setVocabularyMastery: (id: number, l: number) => ipcRenderer.invoke('vocabulary:setMastery', id, l),
  getVocabularyByMastery: (l: number) => ipcRenderer.invoke('vocabulary:getByMastery', l),
  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
  maximizeWindow: () => ipcRenderer.invoke('window:maximize'),
  closeWindow: () => ipcRenderer.invoke('window:close'),
  isMaximized: () => ipcRenderer.invoke('window:isMaximized'),
  onMaximizedChange: (cb: (m: boolean) => void) => { ipcRenderer.on('window:maximized', (_e, m) => cb(m as boolean)) }
})
