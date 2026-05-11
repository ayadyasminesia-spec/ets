
import React, { useState } from 'react';
import { FileText, Printer, Search, Eye, MoreVertical } from 'lucide-react';
import { Invoice, Client, CompanyInfo } from '../types';
import InvoicePreview from './InvoicePreview';

interface Props {
  invoices: Invoice[];
  clients: Client[];
  companyInfo: CompanyInfo;
  searchQuery: string;
}

const Invoices: React.FC<Props> = ({ invoices, clients, companyInfo, searchQuery }) => {
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);

  const filteredInvoices = invoices.filter(inv => {
    const client = clients.find(c => c.id === inv.clientId);
    return (
      inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client?.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  if (viewingInvoice) {
    const client = clients.find(c => c.id === viewingInvoice.clientId)!;
    return (
      <div className="animate-in slide-in-from-right duration-300">
        <div className="flex justify-between items-center mb-6 no-print print:hidden">
          <button 
            onClick={() => setViewingInvoice(null)}
            className="text-slate-500 flex items-center gap-2 hover:text-slate-900"
          >
            <Eye size={18} className="rotate-180" /> Retour à la liste
          </button>
          <div className="flex gap-3">
            <button 
              onClick={() => window.print()}
              className="bg-amber-500 text-slate-900 px-8 py-3 rounded-2xl font-black flex items-center gap-3 shadow-xl shadow-amber-500/20 hover:scale-105 active:scale-95 transition-all"
            >
              <Printer size={20} />
              <span className="uppercase tracking-wider text-sm">Générer PDF / Imprimer</span>
            </button>
            
            {(window as any).electronAPI && (
              <button 
                onClick={async () => {
                  const safeInvoiceNumber = viewingInvoice.invoiceNumber.replace(/\//g, '_');
                  const fileName = `Facture_${safeInvoiceNumber}_${Date.now()}.pdf`;
                  await (window as any).electronAPI.savePDF(fileName);
                }}
                className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-black flex items-center gap-3 shadow-xl hover:scale-105 active:scale-95 transition-all"
              >
                <FileText size={20} className="text-amber-500" />
                <span className="uppercase tracking-wider text-sm">Archiver PDF Auto</span>
              </button>
            )}
          </div>
        </div>
        <InvoicePreview invoice={viewingInvoice} client={client} companyInfo={companyInfo} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Historique des Factures</h2>
          <p className="text-slate-500 text-sm">Consultez et réimprimez vos factures passées</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">N° Facture</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Client</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Total TTC</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredInvoices.map(inv => {
              const client = clients.find(c => c.id === inv.clientId);
              return (
                <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-900">N° {inv.invoiceNumber}</td>
                  <td className="px-6 py-4 text-slate-600">{new Date(inv.date).toLocaleDateString('fr-FR')}</td>
                  <td className="px-6 py-4 font-medium text-slate-700">{client?.name}</td>
                  <td className="px-6 py-4 font-bold text-amber-600">{inv.totalTTC.toLocaleString()} DA</td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => setViewingInvoice(inv)}
                      className="p-2 text-slate-400 hover:text-slate-900 transition-colors"
                    >
                      <Eye size={18} />
                    </button>
                    <button className="p-2 text-slate-400 hover:text-slate-900 transition-colors">
                      <MoreVertical size={18} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filteredInvoices.length === 0 && (
          <div className="text-center py-20 text-slate-400">
            <FileText size={48} className="mx-auto mb-4 opacity-20" />
            <p>Aucune facture trouvée</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Invoices;
