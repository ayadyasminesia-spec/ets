'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // ─── Data ────────────────────────────────────────────
  getData: () => ipcRenderer.invoke('db:getData'),

  // ─── Products ────────────────────────────────────────
  addProduct:    (product)  => ipcRenderer.invoke('db:addProduct', product),
  updateProduct: (product)  => ipcRenderer.invoke('db:updateProduct', product),
  deleteProduct: (id)       => ipcRenderer.invoke('db:deleteProduct', id),

  // ─── Clients ─────────────────────────────────────────
  addClient:    (client) => ipcRenderer.invoke('db:addClient', client),
  updateClient: (client) => ipcRenderer.invoke('db:updateClient', client),
  deleteClient: (id)     => ipcRenderer.invoke('db:deleteClient', id),

  // ─── Invoices ─────────────────────────────────────────
  addInvoice: (invoice) => ipcRenderer.invoke('db:addInvoice', invoice),

  // ─── Settings ─────────────────────────────────────────
  getSettings:    ()         => ipcRenderer.invoke('db:getSettings'),
  updateSettings: (settings) => ipcRenderer.invoke('db:updateSettings', settings),

  // ─── PDF ──────────────────────────────────────────────
  savePDF: (fileName) => ipcRenderer.invoke('print-to-pdf', fileName),
});
