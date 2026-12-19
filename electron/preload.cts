import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('baravu', {
  platform: process.platform,

  copyText: (text: string) => {
    return ipcRenderer.invoke('clipboard:write-text', text)
  },

  insertText: (text: string) => {
    return ipcRenderer.invoke('text:insert', text)
  },
})