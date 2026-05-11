
import React, { useState } from 'react';
import { Trash2, Plus, ArrowLeft, Save } from 'lucide-react';
import { Product, Client, Invoice, InvoiceItem } from '../types';

interface Props {
  products: Product[];
  clients: Client[];
  invoices: Invoice[];
  onSave: (inv: Invoice) => void;
  onCancel: () => void;
}

const InvoiceForm: React.FC<Props> = ({ products, clients, invoices, onSave, onCancel }) => {
  const [selectedClientId, setSelectedClientId] = useState('');
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [paymentMode, setPaymentMode] = useState<'CASH' | 'CHEQUE' | 'TRANSFER'>('CHEQUE');

  const addItem = () => {
    setItems([...items, { productId: '', designation: '', quantity: 1, unitPriceTTC: 0 }]);
  };

  const updateItem = (index: number, field: keyof InvoiceItem, value: string | number) => {
    const newItems = [...items];
    if (field === 'productId') {
      const product = products.find(p => p.id === value);
      if (product) {
        newItems[index] = {
          productId: value as string,
          designation: product.designation,
          quantity: 1,
          unitPriceTTC: product.unitPriceTTC
        };
      }
    } else {
      newItems[index] = { ...newItems[index], [field]: value };
    }
    setItems(newItems);
  };

  // Check if an item exceeds available stock
  const getStockError = (item: InvoiceItem): number | null => {
    const product = products.find(p => p.id === item.productId);
    if (product && item.quantity > product.quantity) return product.quantity;
    return null;
  };

  const hasStockErrors = items.some(item => getStockError(item) !== null);

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const totalTTC = items.reduce((sum, item) => sum + (item.quantity * item.unitPriceTTC), 0);
  const totalHT = totalTTC / 1.19;
  const totalTVA = totalTTC - totalHT;

  const handleSaveWithValidation = () => {
    if (hasStockErrors) {
      const errorItems = items
        .filter(item => getStockError(item) !== null)
        .map(item => `${item.designation} (stock: ${getStockError(item)})`);
      alert(`Stock insuffisant pour :\n${errorItems.join('\n')}`);
      return;
    }
    handleSave();
  };

  const getNextInvoiceNumber = (): string => {
    const currentYear = new Date().getFullYear();
    // Filter invoices for the current year only
    const yearInvoices = invoices.filter(inv => inv.invoiceNumber.endsWith(`/${currentYear}`));
    // Extract the numeric part and find the maximum
    const maxNum = yearInvoices.reduce((max, inv) => {
      const num = parseInt(inv.invoiceNumber.split('/')[0], 10);
      return isNaN(num) ? max : Math.max(max, num);
    }, 0);
    // Next number is max + 1, zero-padded to 3 digits
    return `${String(maxNum + 1).padStart(3, '0')}/${currentYear}`;
  };

  const handleSave = () => {
    if (!selectedClientId || items.length === 0) return;
    
    const invoice: Invoice = {
      id: Date.now().toString(),
      invoiceNumber: getNextInvoiceNumber(),
      date: new Date().toISOString().split('T')[0],
      clientId: selectedClientId,
      items,
      totalTTC,
      paymentMode,
    };
    onSave(invoice);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={onCancel} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-2xl font-bold text-slate-900">Nouvelle Facture</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <h3 className="font-bold text-slate-900">Information Client</h3>
          <select 
            value={selectedClientId} 
            onChange={(e) => setSelectedClientId(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value="">Sélectionner un client...</option>
            {clients.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {selectedClientId && (
            <div className="text-sm text-slate-500 mt-2 space-y-1">
              <p>{clients.find(c => c.id === selectedClientId)?.address}</p>
              <p>NIF: {clients.find(c => c.id === selectedClientId)?.nif}</p>
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <h3 className="font-bold text-slate-900">Mode de Règlement</h3>
          <div className="flex gap-3">
            {['CHEQUE', 'TRANSFER', 'CASH'].map((mode) => (
              <button
                key={mode}
                onClick={() => setPaymentMode(mode as any)}
                className={`flex-1 py-2 px-3 rounded-xl border text-sm font-semibold transition-all ${
                  paymentMode === mode ? 'bg-amber-500 border-amber-500 text-slate-900' : 'border-slate-200 text-slate-500 hover:border-slate-300'
                }`}
              >
                {mode === 'CASH' ? 'Espèces' : mode === 'CHEQUE' ? 'Chèque' : 'Virement'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-slate-900">Lignes de Facture</h3>
          <button 
            onClick={addItem}
            className="text-amber-600 font-bold text-sm flex items-center gap-1 hover:text-amber-500"
          >
            <Plus size={18} /> Ajouter une ligne
          </button>
        </div>

        <div className="space-y-4">
          {items.map((item, index) => {
            const stockError = getStockError(item);
            return (
              <div key={index} className={`grid grid-cols-12 gap-3 items-end p-4 rounded-xl border-2 transition-colors ${
                stockError !== null ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 border-transparent'
              }`}>
                <div className="col-span-5">
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Désignation</label>
                  <select
                    value={item.productId}
                    onChange={(e) => updateItem(index, 'productId', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none text-sm"
                  >
                    <option value="">Sélectionner une pièce...</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.designation} ({p.quantity} en stock)</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold mb-1 uppercase flex items-center gap-1">
                    <span className={stockError !== null ? 'text-rose-500' : 'text-slate-500'}>Qté</span>
                    {stockError !== null && <span className="text-rose-500 text-[9px] font-black">MAX {stockError}</span>}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                    className={`w-full px-3 py-2 rounded-lg border outline-none text-sm ${
                      stockError !== null ? 'border-rose-400 bg-rose-50 text-rose-700' : 'border-slate-200'
                    }`}
                  />
                </div>
                <div className="col-span-3">
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Prix Unit. TTC</label>
                  <input
                    type="number"
                    value={item.unitPriceTTC}
                    readOnly
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-100 text-slate-500 outline-none text-sm"
                  />
                </div>
                <div className="col-span-2 text-right">
                  <button
                    onClick={() => removeItem(index)}
                    className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            );
          })}

          {items.length === 0 && (
            <div className="text-center py-12 text-slate-400 border-2 border-dashed border-slate-100 rounded-2xl">
              Aucun article ajouté
            </div>
          )}
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 flex justify-between items-end">
          <div className="text-slate-500 text-sm space-y-1">
            <p>Calcul automatique de la TVA (19%)</p>
            <div className="flex gap-4">
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-400">Total HT</span>
                <span className="font-semibold">{totalHT.toLocaleString(undefined, {minimumFractionDigits: 2})} DA</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-400">TVA (19%)</span>
                <span className="font-semibold text-amber-600">{totalTVA.toLocaleString(undefined, {minimumFractionDigits: 2})} DA</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <span className="text-sm text-slate-500 font-medium uppercase tracking-wider">Net à Payer (TTC)</span>
            <p className="text-4xl font-black text-slate-900">{totalTTC.toLocaleString()} DA</p>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <button 
          onClick={onCancel}
          className="px-8 py-3 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-white transition-colors"
        >
          Abandonner
        </button>
        <button
          onClick={handleSaveWithValidation}
          disabled={!selectedClientId || items.length === 0 || hasStockErrors}
          className="px-8 py-3 rounded-xl bg-amber-500 font-bold text-slate-900 hover:bg-amber-400 transition-colors shadow-lg shadow-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          title={hasStockErrors ? 'Corrigez les quantités en rouge avant de continuer' : ''}
        >
          <Save size={20} />
          Générer la Facture
        </button>
      </div>
    </div>
  );
};

export default InvoiceForm;
