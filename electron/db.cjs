'use strict';

const path = require('path');
const fs = require('fs');

let db = null;

/**
 * Initialize the SQLite database.
 * @param {string} userDataPath - Electron app.getPath('userData')
 */
function initDB(userDataPath) {
  const Database = require('better-sqlite3');
  const dataDir = path.join(userDataPath, 'MazouzData');
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

  const dbPath = path.join(dataDir, 'mazouz.db');
  db = new Database(dbPath);

  // Enable WAL mode for better performance
  db.pragma('journal_mode = WAL');

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      designation TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 0,
      unitPriceTTC REAL NOT NULL DEFAULT 0,
      category TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS clients (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      address TEXT NOT NULL DEFAULT '',
      rc TEXT NOT NULL DEFAULT '',
      nis TEXT NOT NULL DEFAULT '',
      nif TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id TEXT PRIMARY KEY,
      invoiceNumber TEXT NOT NULL,
      date TEXT NOT NULL,
      clientId TEXT NOT NULL,
      items TEXT NOT NULL,
      totalTTC REAL NOT NULL DEFAULT 0,
      paymentMode TEXT NOT NULL DEFAULT 'CASH'
    );

    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY DEFAULT 1,
      data TEXT NOT NULL
    );
  `);

  console.log('[DB] Initialized at:', dbPath);
  return db;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function requireDB() {
  if (!db) throw new Error('Database not initialized');
  return db;
}

// ─── GET ALL DATA ──────────────────────────────────────────────────────────────

function getData() {
  const d = requireDB();
  const products = d.prepare('SELECT * FROM products').all();
  const clients  = d.prepare('SELECT * FROM clients').all();
  const invoices = d.prepare('SELECT * FROM invoices ORDER BY date DESC').all()
    .map(inv => ({ ...inv, items: JSON.parse(inv.items) }));
  const settingsRow = d.prepare('SELECT data FROM settings WHERE id = 1').get();
  const settings = settingsRow ? JSON.parse(settingsRow.data) : null;
  return { products, clients, invoices, settings };
}

// ─── PRODUCTS ──────────────────────────────────────────────────────────────────

function addProduct(product) {
  const d = requireDB();
  d.prepare(
    'INSERT INTO products (id, designation, quantity, unitPriceTTC, category) VALUES (?, ?, ?, ?, ?)'
  ).run(product.id, product.designation, product.quantity, product.unitPriceTTC, product.category);
  return { success: true };
}

function updateProduct(product) {
  const d = requireDB();
  d.prepare(
    'UPDATE products SET designation=?, quantity=?, unitPriceTTC=?, category=? WHERE id=?'
  ).run(product.designation, product.quantity, product.unitPriceTTC, product.category, product.id);
  return { success: true };
}

function deleteProduct(id) {
  const d = requireDB();
  d.prepare('DELETE FROM products WHERE id = ?').run(id);
  return { success: true };
}

// ─── CLIENTS ───────────────────────────────────────────────────────────────────

function addClient(client) {
  const d = requireDB();
  d.prepare(
    'INSERT INTO clients (id, name, address, rc, nis, nif) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(client.id, client.name, client.address, client.rc, client.nis, client.nif);
  return { success: true };
}

function updateClient(client) {
  const d = requireDB();
  d.prepare(
    'UPDATE clients SET name=?, address=?, rc=?, nis=?, nif=? WHERE id=?'
  ).run(client.name, client.address, client.rc, client.nis, client.nif, client.id);
  return { success: true };
}

function deleteClient(id) {
  const d = requireDB();
  d.prepare('DELETE FROM clients WHERE id = ?').run(id);
  return { success: true };
}

// ─── INVOICES ──────────────────────────────────────────────────────────────────

function addInvoice(invoice) {
  const d = requireDB();

  // Use a transaction: insert invoice + decrement stock atomically
  const addInvoiceTx = d.transaction((inv) => {
    d.prepare(
      'INSERT INTO invoices (id, invoiceNumber, date, clientId, items, totalTTC, paymentMode) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(
      inv.id,
      inv.invoiceNumber,
      inv.date,
      inv.clientId,
      JSON.stringify(inv.items),
      inv.totalTTC,
      inv.paymentMode
    );

    // Decrement stock for each item
    const decrementStmt = d.prepare(
      'UPDATE products SET quantity = MAX(0, quantity - ?) WHERE id = ?'
    );
    for (const item of inv.items) {
      decrementStmt.run(item.quantity, item.productId);
    }
  });

  addInvoiceTx(invoice);

  // Return updated product list
  const products = d.prepare('SELECT * FROM products').all();
  return { success: true, products };
}

// ─── SETTINGS ──────────────────────────────────────────────────────────────────

function getSettings() {
  const d = requireDB();
  const row = d.prepare('SELECT data FROM settings WHERE id = 1').get();
  return row ? JSON.parse(row.data) : null;
}

function updateSettings(settings) {
  const d = requireDB();
  d.prepare(
    'INSERT INTO settings (id, data) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET data=excluded.data'
  ).run(JSON.stringify(settings));
  return { success: true };
}

module.exports = {
  initDB,
  getData,
  addProduct,
  updateProduct,
  deleteProduct,
  addClient,
  updateClient,
  deleteClient,
  addInvoice,
  getSettings,
  updateSettings,
};
