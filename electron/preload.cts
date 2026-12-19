import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('baravu', {
  platform: process.platform,

  copyText: (text: string) => {
    return ipcRenderer.invoke('clipboard:write-text', text)
  },

  insertText: (text: string) => {
    return ipcRenderer.invoke('text:insert', text)
  },

  autoInsertText: (text: string) => {
    return ipcRenderer.invoke('text:auto-insert', text)
  },

  onToggleRecording: (callback: () => void) => {
    ipcRenderer.on('shortcut:toggle-recording', callback)

    return () => {
      ipcRenderer.removeListener('shortcut:toggle-recording', callback)
    }
  },
})