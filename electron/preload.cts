import { contextBridge } from 'electron'

contextBridge.exposeInMainWorld('baravu', {
  platform: process.platform,
})