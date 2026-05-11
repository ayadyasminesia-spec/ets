'use strict';

const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');

const isDev = !app.isPackaged;

// ─── Database ──────────────────────────────────────────────────────────────────
const db = require('./db.cjs');

// ─── Window ────────────────────────────────────────────────────────────────────
function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 700,
    title: 'Ets Mazouz - Manager Pro',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs'),
    },
    backgroundColor: '#0F172A',
    show: false,
  });

  win.once('ready-to-show', () => win.show());
  win.removeMenu();

  if (isDev) {
    // Dev: Vite dev server (started separately via concurrently)
    win.loadURL('http://localhost:5173');
    win.webContents.openDevTools();
  } else {
    // Production: load the static built frontend
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

// ─── IPC Handlers ─────────────────────────────────────────────────────────────

ipcMain.handle('db:getData',       () => db.getData());
ipcMain.handle('db:addProduct',    (_, p)  => db.addProduct(p));
ipcMain.handle('db:updateProduct', (_, p)  => db.updateProduct(p));
ipcMain.handle('db:deleteProduct', (_, id) => db.deleteProduct(id));
ipcMain.handle('db:addClient',     (_, c)  => db.addClient(c));
ipcMain.handle('db:updateClient',  (_, c)  => db.updateClient(c));
ipcMain.handle('db:deleteClient',  (_, id) => db.deleteClient(id));
ipcMain.handle('db:addInvoice',    (_, inv) => db.addInvoice(inv));
ipcMain.handle('db:getSettings',   () => db.getSettings());
ipcMain.handle('db:updateSettings',(_, s)  => db.updateSettings(s));

// ─── PDF Export ────────────────────────────────────────────────────────────────
ipcMain.handle('print-to-pdf', async (event, fileName) => {
  const win = BrowserWindow.getFocusedWindow();
  if (!win) throw new Error('No focused window');

  const pdfDir = path.join(app.getPath('documents'), 'EtsMazouz_Factures');
  if (!fs.existsSync(pdfDir)) fs.mkdirSync(pdfDir, { recursive: true });

  const pdfPath = path.join(pdfDir, fileName);
  const data = await win.webContents.printToPDF({
    marginsType: 0,
    printBackground: true,
    pageSize: 'A4',
  });

  fs.writeFileSync(pdfPath, data);
  shell.openPath(pdfPath);
  return pdfPath;
});

// ─── App Lifecycle ────────────────────────────────────────────────────────────
app.whenReady().then(() => {
  // Initialize DB before creating the window
  db.initDB(app.getPath('userData'));
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
