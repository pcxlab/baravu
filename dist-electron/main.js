import { app, BrowserWindow, session, ipcMain, clipboard, globalShortcut, } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const execFileAsync = promisify(execFile);
let mainWindow = null;
function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}
// Register the global recording shortcut.
function registerGlobalShortcut() {
    const shortcut = 'CommandOrControl+Shift+Space';
    const registered = globalShortcut.register(shortcut, () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('shortcut:toggle-recording');
        }
    });
    if (!registered) {
        console.error(`Failed to register global shortcut: ${shortcut}`);
    }
    else {
        console.log(`Global shortcut registered: ${shortcut}`);
    }
}
// Simulate Ctrl + V in the currently active Windows application.
async function pasteIntoActiveApplication() {
    const powershellScript = `
    Add-Type @'
using System;
using System.Runtime.InteropServices;

public class BaravuKeyboard {
    [DllImport("user32.dll")]
    public static extern void keybd_event(
        byte bVk,
        byte bScan,
        uint dwFlags,
        UIntPtr dwExtraInfo
    );
}
'@

    Start-Sleep -Milliseconds 500

    [BaravuKeyboard]::keybd_event(0x11, 0, 0, [UIntPtr]::Zero)
    [BaravuKeyboard]::keybd_event(0x56, 0, 0, [UIntPtr]::Zero)
    [BaravuKeyboard]::keybd_event(0x56, 0, 2, [UIntPtr]::Zero)
    [BaravuKeyboard]::keybd_event(0x11, 0, 2, [UIntPtr]::Zero)
  `;
    await execFileAsync('powershell.exe', [
        '-NoProfile',
        '-NonInteractive',
        '-WindowStyle',
        'Hidden',
        '-Command',
        powershellScript,
    ], {
        windowsHide: true,
        timeout: 10000,
    });
}
// Handle clipboard requests from React.
ipcMain.handle('clipboard:write-text', (_event, text) => {
    if (typeof text !== 'string') {
        throw new Error('Invalid clipboard text.');
    }
    clipboard.writeText(text);
    return true;
});
// Manual insertion: minimize Baravu before pasting.
ipcMain.handle('text:insert', async (_event, text) => {
    if (process.platform !== 'win32') {
        throw new Error('Text insertion is currently supported only on Windows.');
    }
    if (typeof text !== 'string' || !text.trim()) {
        throw new Error('Invalid text for insertion.');
    }
    const window = BrowserWindow.getFocusedWindow();
    if (!window) {
        throw new Error('Baravu window is not available.');
    }
    clipboard.writeText(text);
    window.minimize();
    try {
        await pasteIntoActiveApplication();
        return true;
    }
    catch (error) {
        window.restore();
        window.focus();
        console.error('Windows text insertion failed:', error);
        throw new Error('Unable to insert text into the active application.', { cause: error });
    }
});
// Automatic insertion: do not minimize or focus Baravu.
ipcMain.handle('text:auto-insert', async (_event, text) => {
    if (process.platform !== 'win32') {
        throw new Error('Text insertion is currently supported only on Windows.');
    }
    if (typeof text !== 'string' || !text.trim()) {
        throw new Error('Invalid text for automatic insertion.');
    }
    try {
        clipboard.writeText(text);
        await pasteIntoActiveApplication();
        return true;
    }
    catch (error) {
        console.error('Automatic text insertion failed:', error);
        throw new Error('Unable to automatically insert text into the active application.', { cause: error });
    }
});
app.whenReady().then(() => {
    session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
        callback(permission === 'media');
    });
    createWindow();
    registerGlobalShortcut();
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});
app.on('will-quit', () => {
    globalShortcut.unregisterAll();
});
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
//# sourceMappingURL=main.js.map