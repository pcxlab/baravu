import { app, BrowserWindow, session, ipcMain, clipboard, } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const execFileAsync = promisify(execFile);
function createWindow() {
    const mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });
    mainWindow.loadURL('http://localhost:5173');
}
// Handle clipboard requests from React.
ipcMain.handle('clipboard:write-text', (_event, text) => {
    if (typeof text !== 'string') {
        throw new Error('Invalid clipboard text.');
    }
    clipboard.writeText(text);
    return true;
});
// Insert text into the previously active Windows application.
ipcMain.handle('text:insert', async (_event, text) => {
    if (process.platform !== 'win32') {
        throw new Error('Text insertion is currently supported only on Windows.');
    }
    if (typeof text !== 'string' || !text.trim()) {
        throw new Error('Invalid text for insertion.');
    }
    const mainWindow = BrowserWindow.getFocusedWindow();
    if (!mainWindow) {
        throw new Error('Baravu window is not available.');
    }
    // Copy the improved text to the Windows clipboard.
    clipboard.writeText(text);
    // Minimize Baravu so the previously active application regains focus.
    mainWindow.minimize();
    try {
        // Simulate Ctrl + V using the Windows keyboard API.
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

      # Ctrl down
      [BaravuKeyboard]::keybd_event(0x11, 0, 0, [UIntPtr]::Zero)

      # V down
      [BaravuKeyboard]::keybd_event(0x56, 0, 0, [UIntPtr]::Zero)

      # V up
      [BaravuKeyboard]::keybd_event(0x56, 0, 2, [UIntPtr]::Zero)

      # Ctrl up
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
        return true;
    }
    catch (error) {
        // Restore Baravu if insertion fails.
        mainWindow.restore();
        mainWindow.focus();
        console.error('Windows text insertion failed:', error);
        throw new Error('Unable to insert text into the active application.', { cause: error });
    }
});
app.whenReady().then(() => {
    // Allow microphone access.
    session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
        callback(permission === 'media');
    });
    createWindow();
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
//# sourceMappingURL=main.js.map