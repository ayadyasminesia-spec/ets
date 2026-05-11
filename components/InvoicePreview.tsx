
import React from 'react';
import { Invoice, Client, CompanyInfo } from '../types';
import Logo from './Logo';

interface Props {
  invoice: Invoice;
  client: Client;
  companyInfo: CompanyInfo;
}

const InvoicePreview: React.FC<Props> = ({ invoice, client, companyInfo }) => {
  const totalHT = invoice.totalTTC / 1.19;
  const totalTVA = invoice.totalTTC - totalHT;

  // Simple number to word converter for French
  const numberToFrenchWords = (n: number) => {
    // In a real app, use a library. For now, we'll format the string.
    return `${n.toLocaleString('fr-FR')} DINARS ALGERIENS (TTC)`;
  };

  return (
    <div className="bg-white p-8 md:p-12 border border-slate-200 shadow-xl max-w-[850px] mx-auto print:shadow-none print:border-none print:p-0 print:max-w-none print:w-full">
      {/* Header */}
      <div className="flex justify-between items-start mb-12 border-b-2 border-slate-900 pb-8">
        <div className="flex gap-6 items-start">
          <div className="bg-amber-500 p-4 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/10">
              <Logo size={48} className="text-slate-900" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tighter mb-4">{companyInfo.name}</h1>
            <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-[10px] text-slate-700 font-bold uppercase tracking-tight">
              <p className="col-span-2">Siège social : <span className="font-medium lowercase truncate">{companyInfo.address}</span></p>
              <p>R.C : <span className="font-medium">{companyInfo.rc}</span></p>
              <p>NIF : <span className="font-medium">{companyInfo.nif}</span></p>
              <p>A.I : <span className="font-medium">{companyInfo.ai}</span></p>
              <p>NIS : <span className="font-medium">{companyInfo.nis}</span></p>
              <p className="col-span-2">RIB : <span className="font-medium">{companyInfo.rib}</span></p>
              <p className="col-span-2">Tel : <span className="font-medium">{companyInfo.phone}</span></p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between mb-8">
        <div>
          <h2 className="text-xl font-bold text-slate-900 uppercase">FACTURE N°{invoice.invoiceNumber}</h2>
        </div>
        <div className="text-right">
          <div className="space-y-1">
            <p className="font-black text-slate-900">DOIT : {client.name}</p>
            <div className="text-[11px] text-slate-600 font-medium">
              <p className="max-w-[250px] ml-auto">{client.address}</p>
              <p>RC: {client.rc}</p>
              <p>NIS: {client.nis}</p>
              <p>NIF: {client.nif}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <p className="text-sm font-semibold">Mode de Règlement ({invoice.paymentMode === 'CHEQUE' ? 'CHEQUE' : invoice.paymentMode === 'TRANSFER' ? 'VIREMENT' : 'ESPECES'}) Bancaire</p>
      </div>

      {/* Table */}
      <table className="w-full border-collapse mb-6">
        <thead>
          <tr className="bg-slate-100">
            <th className="border-2 border-slate-900 p-3 text-[10px] font-black uppercase w-12 text-center">N°</th>
            <th className="border-2 border-slate-900 p-3 text-[10px] font-black uppercase text-left">Désignation des produits ou prestations</th>
            <th className="border-2 border-slate-900 p-3 text-[10px] font-black uppercase w-16 text-center">Qté</th>
            <th className="border-2 border-slate-900 p-3 text-[10px] font-black uppercase text-right w-32">P.U HT (DA)</th>
            <th className="border-2 border-slate-900 p-3 text-[10px] font-black uppercase text-right w-36">Montant HT (DA)</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, idx) => {
            const unitHT = item.unitPriceTTC / 1.19;
            const lineHT = unitHT * item.quantity;
            return (
              <tr key={idx} className="h-10">
                <td className="border-2 border-slate-900 p-3 text-xs text-center font-medium">{String(idx + 1).padStart(2, '0')}</td>
                <td className="border-2 border-slate-900 p-3 text-xs font-black uppercase">{item.designation}</td>
                <td className="border-2 border-slate-900 p-3 text-xs text-center font-bold">{String(item.quantity).padStart(2, '0')}</td>
                <td className="border-2 border-slate-900 p-3 text-xs text-right font-medium">{unitHT.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                <td className="border-2 border-slate-900 p-3 text-xs text-right font-black">{lineHT.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Summary calculations */}
      <div className="flex justify-end mb-10">
        <table className="w-72 border-collapse">
          <tbody>
            <tr>
              <td className="border-2 border-slate-900 p-3 text-[10px] font-black uppercase bg-slate-100 italic">Total Hors Taxe (HT)</td>
              <td className="border-2 border-slate-900 p-3 text-xs font-black text-right">{totalHT.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
            </tr>
            <tr>
              <td className="border-2 border-slate-900 p-3 text-[10px] font-black uppercase bg-slate-100 italic">TVA 19%</td>
              <td className="border-2 border-slate-900 p-3 text-xs font-black text-right">{totalTVA.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
            </tr>
            <tr>
              <td className="border-2 border-slate-900 p-3 text-[11px] font-black uppercase bg-slate-900 text-white">Net à Payer (TTC)</td>
              <td className="border-2 border-slate-900 p-3 text-base font-black text-right bg-amber-500 text-slate-900">{invoice.totalTTC.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})} DA</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mb-12">
        <p className="text-xs italic font-bold">Arrêtée la présente facture à la somme de : <span className="uppercase">{numberToFrenchWords(invoice.totalTTC)}</span></p>
      </div>

      <div className="flex justify-end">
        <div className="text-center w-64 space-y-1">
          <p className="text-sm font-bold uppercase underline">Béjaïa, le {new Date(invoice.date).toLocaleDateString('fr-FR')}</p>
          <p className="text-sm font-bold">Le Gérant</p>
          <p className="text-sm font-bold pt-4 text-slate-800">Mr Mazouz</p>
          <div className="h-20 flex items-center justify-center opacity-30 border-2 border-dashed border-slate-200 mt-4 rounded">
            <span className="text-[10px] italic">Cachet et Signature</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;
