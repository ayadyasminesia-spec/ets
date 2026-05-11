
import React, { useState, useMemo } from 'react';
import { Calendar, Printer, TrendingUp, DollarSign, FileText, ChevronLeft, ChevronRight } from 'lucide-react';
import { Invoice, Client } from '../types';
import { COMPANY_DETAILS } from '../constants';
import Logo from './Logo';

interface Props {
  invoices: Invoice[];
  clients: Client[];
}

const MonthlyReport: React.FC<Props> = ({ invoices, clients }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());

  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth();

  const monthInvoices = useMemo(() => {
    return invoices.filter(inv => {
      const invDate = new Date(inv.date);
      return invDate.getFullYear() === year && invDate.getMonth() === month;
    }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [invoices, year, month]);

  const stats = useMemo(() => {
    const totalTTC = monthInvoices.reduce((sum, inv) => sum + inv.totalTTC, 0);
    const totalHT = totalTTC / 1.19;
    const totalTVA = totalTTC - totalHT;
    return { totalTTC, totalHT, totalTVA, count: monthInvoices.length };
  }, [monthInvoices]);

  const monthNames = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
  ];

  const handlePrevMonth = () => {
    setSelectedDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setSelectedDate(new Date(year, month + 1, 1));
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 leading-tight">Rapport Mensuel des Ventes</h2>
          <p className="text-slate-500 text-sm">Visualisez le bilan détaillé de vos opérations mensuelles</p>
        </div>
        
        <div className="flex items-center gap-4 bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
          <button 
            onClick={handlePrevMonth}
            className="p-2 hover:bg-slate-50 rounded-xl transition-colors text-slate-400 hover:text-slate-900"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 rounded-xl border border-amber-100 min-w-[180px] justify-center">
            <Calendar size={18} className="text-amber-600" />
            <span className="font-black text-slate-900 uppercase tracking-wide">
              {monthNames[month]} {year}
            </span>
          </div>
          <button 
            onClick={handleNextMonth}
            className="p-2 hover:bg-slate-50 rounded-xl transition-colors text-slate-400 hover:text-slate-900"
          >
            <ChevronRight size={20} />
          </button>
          
          <div className="h-8 w-[1px] bg-slate-100 mx-2"></div>
          
          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-slate-800 transition-all active:scale-95 shadow-lg shadow-slate-900/10"
          >
            <Printer size={18} />
            <span>Imprimer Bilan</span>
          </button>
        </div>
      </div>

      {/* Stats Cards - No Print */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 no-print">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-amber-100 rounded-2xl text-amber-600">
              <TrendingUp size={24} />
            </div>
          </div>
          <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-1">Total TTC</p>
          <h3 className="text-2xl font-black text-slate-900">{stats.totalTTC.toLocaleString()} DA</h3>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 rounded-2xl text-blue-600">
              <DollarSign size={24} />
            </div>
          </div>
          <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-1">Total HT</p>
          <h3 className="text-2xl font-black text-slate-900">{stats.totalHT.toLocaleString(undefined, {maximumFractionDigits: 0})} DA</h3>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-indigo-100 rounded-2xl text-indigo-600">
              <FileText size={24} />
            </div>
          </div>
          <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-1">Nombre de Factures</p>
          <h3 className="text-2xl font-black text-slate-900">{stats.count}</h3>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-rose-100 rounded-2xl text-rose-600">
              <TrendingUp size={24} className="rotate-45" />
            </div>
          </div>
          <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-1">TVA Collectée (19%)</p>
          <h3 className="text-2xl font-black text-slate-900">{stats.totalTVA.toLocaleString(undefined, {maximumFractionDigits: 0})} DA</h3>
        </div>
      </div>

      {/* Report Preview / Print Area */}
      <div className="bg-white p-8 md:p-12 border border-slate-200 shadow-xl rounded-3xl print:shadow-none print:border-none print:p-0 max-w-[1000px] mx-auto overflow-hidden">
        {/* Print Only Header */}
        <div className="hidden print:block mb-10">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-4">
              <div className="bg-amber-500 p-2 rounded">
                <Logo size={32} className="text-slate-900" />
              </div>
              <div className="flex flex-col">
                <h1 className="text-xl font-black text-slate-900">{COMPANY_DETAILS.name}</h1>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Bilan Mensuel des Ventes</p>
              </div>
            </div>
            <div className="text-right text-[10px] text-slate-400 font-bold">
              Imprimé le {new Date().toLocaleDateString('fr-FR')} à {new Date().toLocaleTimeString('fr-FR')}
            </div>
          </div>
        </div>

        <div className="mb-10 text-center">
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter decoration-amber-500 decoration-4 underline-offset-8 underline">
              JOURNAL DES VENTES - {monthNames[month]} {year}
            </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className="border border-slate-900 p-3 text-[10px] font-black uppercase text-left w-20">Date</th>
                <th className="border border-slate-900 p-3 text-[10px] font-black uppercase text-left w-24">N° Facture</th>
                <th className="border border-slate-900 p-3 text-[10px] font-black uppercase text-left">Client</th>
                <th className="border border-slate-900 p-3 text-[10px] font-black uppercase text-right w-28">Total HT</th>
                <th className="border border-slate-900 p-3 text-[10px] font-black uppercase text-right w-24">TVA (19%)</th>
                <th className="border border-slate-900 p-3 text-[10px] font-black uppercase text-right w-32">Total TTC</th>
              </tr>
            </thead>
            <tbody>
              {monthInvoices.length > 0 ? (
                monthInvoices.map((inv, idx) => {
                  const client = clients.find(c => c.id === inv.clientId);
                  const ht = inv.totalTTC / 1.19;
                  const tva = inv.totalTTC - ht;
                  return (
                    <tr key={inv.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                      <td className="border border-slate-200 p-3 text-xs font-medium">{new Date(inv.date).toLocaleDateString('fr-FR')}</td>
                      <td className="border border-slate-200 p-3 text-xs font-black uppercase">{inv.invoiceNumber}</td>
                      <td className="border border-slate-200 p-3 text-xs font-bold uppercase truncate max-w-[200px]">{client?.name || 'Client inconnu'}</td>
                      <td className="border border-slate-200 p-3 text-xs text-right font-medium">{ht.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                      <td className="border border-slate-200 p-3 text-xs text-right font-medium">{tva.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                      <td className="border border-slate-200 p-3 text-xs text-right font-black text-amber-600">{inv.totalTTC.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="border border-slate-200 p-20 text-center text-slate-400 italic">
                    Aucune vente enregistrée pour ce mois.
                  </td>
                </tr>
              )}
            </tbody>
            {monthInvoices.length > 0 && (
              <tfoot>
                <tr className="bg-slate-900 text-white font-black">
                  <td colSpan={3} className="border border-slate-900 p-4 text-xs uppercase tracking-widest text-right">TOTAL MENSUEL</td>
                  <td className="border border-slate-900 p-4 text-xs text-right">{stats.totalHT.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                  <td className="border border-slate-900 p-4 text-xs text-right">{stats.totalTVA.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                  <td className="border border-slate-900 p-4 text-sm text-right bg-amber-500 text-slate-900">{stats.totalTTC.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})} DA</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* Breakdown by Product Category or similar could go here */}
        
        <div className="mt-12 hidden print:flex justify-between items-end">
          <div className="max-w-[400px]">
            <p className="text-[9px] uppercase font-bold text-slate-400 mb-2">Notes & Observations</p>
            <div className="h-24 w-full border border-slate-200 rounded p-2 text-[10px] text-slate-600 italic">
              Certification de conformité du journal des ventes pour la période du 01/{String(month + 1).padStart(2, '0')}/{year} au {new Date(year, month + 1, 0).getDate()}/{String(month + 1).padStart(2, '0')}/{year}.
            </div>
          </div>
          <div className="text-center w-64">
            <p className="text-xs font-bold uppercase underline mb-8">Visa de la Direction</p>
            <p className="text-sm font-black uppercase">{COMPANY_DETAILS.name}</p>
            <div className="h-20 flex items-center justify-center opacity-30 mt-2">
               <span className="text-[10px] italic">Cachet et Signature</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MonthlyReport;
