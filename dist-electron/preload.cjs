"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld('baravu', {
    platform: process.platform,
    copyText: (text) => {
        return electron_1.ipcRenderer.invoke('clipboard:write-text', text);
    },
    insertText: (text) => {
        return electron_1.ipcRenderer.invoke('text:insert', text);
    },
    autoInsertText: (text) => {
        return electron_1.ipcRenderer.invoke('text:auto-insert', text);
    },
    onToggleRecording: (callback) => {
        electron_1.ipcRenderer.on('shortcut:toggle-recording', callback);
        return () => {
            electron_1.ipcRenderer.removeListener('shortcut:toggle-recording', callback);
        };
    },
});
//# sourceMappingURL=preload.cjs.map