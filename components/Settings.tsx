
import React, { useState, useEffect } from 'react';
import { Save, Building2, Phone, Mail, MapPin, Hash, CreditCard } from 'lucide-react';
import { CompanyInfo } from '../types';

interface Props {
  initialSettings: CompanyInfo;
  onSave: (settings: CompanyInfo) => Promise<void>;
}

const Settings: React.FC<Props> = ({ initialSettings, onSave }) => {
  const [settings, setSettings] = useState<CompanyInfo>(initialSettings);
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSave(settings);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Paramètres du Profil</h2>
        <p className="text-slate-500 font-medium">Configurez les informations de votre entreprise pour vos factures.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Company Name */}
            <div className="space-y-2 col-span-2">
              <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                <Building2 size={14} className="text-amber-500" />
                Nom de l'Entreprise
              </label>
              <input
                type="text"
                name="name"
                value={settings.name}
                onChange={handleChange}
                className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-bold text-slate-900"
                required
              />
            </div>

            {/* Address */}
            <div className="space-y-2 col-span-2">
              <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                <MapPin size={14} className="text-amber-500" />
                Adresse du Siège Social
              </label>
              <textarea
                name="address"
                value={settings.address}
                onChange={handleChange}
                rows={2}
                className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-bold text-slate-900 resize-none"
                required
              />
            </div>

            {/* Contact Info */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                <Phone size={14} className="text-amber-500" />
                Téléphone
              </label>
              <input
                type="text"
                name="phone"
                value={settings.phone}
                onChange={handleChange}
                className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-bold text-slate-900"
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                <Mail size={14} className="text-amber-500" />
                Email
              </label>
              <input
                type="email"
                name="email"
                value={settings.email}
                onChange={handleChange}
                className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-bold text-slate-900"
              />
            </div>

            {/* Legal IDs */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                <Hash size={14} className="text-amber-500" />
                Registre du Commerce (RC)
              </label>
              <input
                type="text"
                name="rc"
                value={settings.rc}
                onChange={handleChange}
                className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-bold text-slate-900"
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                <Hash size={14} className="text-amber-500" />
                NIF
              </label>
              <input
                type="text"
                name="nif"
                value={settings.nif}
                onChange={handleChange}
                className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-bold text-slate-900"
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                <Hash size={14} className="text-amber-500" />
                Article d'Imposition (A.I)
              </label>
              <input
                type="text"
                name="ai"
                value={settings.ai}
                onChange={handleChange}
                className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-bold text-slate-900"
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                <Hash size={14} className="text-amber-500" />
                NIS
              </label>
              <input
                type="text"
                name="nis"
                value={settings.nis}
                onChange={handleChange}
                className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-bold text-slate-900"
              />
            </div>

            {/* Bank Info */}
            <div className="space-y-2 col-span-2">
              <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                <CreditCard size={14} className="text-amber-500" />
                RIB (Coordonnées Bancaires)
              </label>
              <input
                type="text"
                name="rib"
                value={settings.rib}
                onChange={handleChange}
                className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-bold text-slate-900"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-black px-10 py-4 rounded-2xl flex items-center gap-3 shadow-xl shadow-amber-500/20 transition-all active:scale-95 disabled:opacity-50"
          >
            {isSaving ? (
              <div className="w-5 h-5 border-2 border-slate-900/30 border-t-slate-900 rounded-full animate-spin"></div>
            ) : (
              <Save size={20} />
            )}
            Enregistrer les Modifications
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
