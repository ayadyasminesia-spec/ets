
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  FileText, 
  PlusCircle, 
  Settings as SettingsIcon, 
  Search, 
  HardHat,
  ChevronRight,
  Bell,
  BarChart3,
  Database
} from 'lucide-react';
import { View, Product, Client, Invoice, CompanyInfo } from './types';
import { INITIAL_PRODUCTS, INITIAL_CLIENTS, COMPANY_DETAILS } from './constants';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Clients from './components/Clients';
import Invoices from './components/Invoices';
import InvoiceForm from './components/InvoiceForm';
import MonthlyReport from './components/MonthlyReport';
import Settings from './components/Settings';
import Logo from './components/Logo';

// Type augmentation so TypeScript knows about electronAPI on window
declare global {
  interface Window {
    electronAPI: {
      getData: () => Promise<{ products: Product[]; clients: Client[]; invoices: Invoice[]; settings: CompanyInfo | null }>;
      addProduct:    (p: Product)  => Promise<{ success: boolean }>;
      updateProduct: (p: Product)  => Promise<{ success: boolean }>;
      deleteProduct: (id: string)  => Promise<{ success: boolean }>;
      addClient:     (c: Client)   => Promise<{ success: boolean }>;
      updateClient:  (c: Client)   => Promise<{ success: boolean }>;
      deleteClient:  (id: string)  => Promise<{ success: boolean }>;
      addInvoice:    (inv: Invoice) => Promise<{ success: boolean; products: Product[] }>;
      getSettings:   () => Promise<CompanyInfo | null>;
      updateSettings:(s: CompanyInfo) => Promise<{ success: boolean }>;
      savePDF:       (fileName: string) => Promise<string>;
    };
  }
}

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>(COMPANY_DETAILS);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // ─── Load all data from SQLite via IPC on startup ────────────────────────────
  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await window.electronAPI.getData();
        setProducts(data.products.length > 0 ? data.products : INITIAL_PRODUCTS);
        setClients(data.clients.length > 0 ? data.clients : INITIAL_CLIENTS);
        setInvoices(data.invoices || []);
        if (data.settings) {
          setCompanyInfo(data.settings);
        }
      } catch (error) {
        console.error('Failed to load data via IPC:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // ─── Products ────────────────────────────────────────────────────────────────
  const handleAddProduct = async (p: Product) => {
    setIsSaving(true);
    try {
      await window.electronAPI.addProduct(p);
      setProducts(prev => [...prev, p]);
    } catch (error) {
      console.error('Failed to add product:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateProduct = async (p: Product) => {
    setIsSaving(true);
    try {
      await window.electronAPI.updateProduct(p);
      setProducts(prev => prev.map(item => item.id === p.id ? p : item));
    } catch (error) {
      console.error('Failed to update product:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    setIsSaving(true);
    try {
      await window.electronAPI.deleteProduct(id);
      setProducts(prev => prev.filter(item => item.id !== id));
    } catch (error) {
      console.error('Failed to delete product:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // ─── Clients ─────────────────────────────────────────────────────────────────
  const handleAddClient = async (c: Client) => {
    setIsSaving(true);
    try {
      await window.electronAPI.addClient(c);
      setClients(prev => [...prev, c]);
    } catch (error) {
      console.error('Failed to add client:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateClient = async (c: Client) => {
    setIsSaving(true);
    try {
      await window.electronAPI.updateClient(c);
      setClients(prev => prev.map(item => item.id === c.id ? c : item));
    } catch (error) {
      console.error('Failed to update client:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteClient = async (id: string) => {
    setIsSaving(true);
    try {
      await window.electronAPI.deleteClient(id);
      setClients(prev => prev.filter(item => item.id !== id));
    } catch (error) {
      console.error('Failed to delete client:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // ─── Invoices ─────────────────────────────────────────────────────────────────
  const handleAddInvoice = async (inv: Invoice) => {
    setIsSaving(true);
    try {
      const result = await window.electronAPI.addInvoice(inv);
      if (result.success) {
        setInvoices(prev => [inv, ...prev]);
        // Sync products with updated quantities from DB (atomic decrement)
        setProducts(result.products);
        setActiveView('invoices');
      }
    } catch (error) {
      console.error('Failed to add invoice:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // ─── Settings ─────────────────────────────────────────────────────────────────
  const handleUpdateSettings = async (s: CompanyInfo) => {
    setIsSaving(true);
    try {
      await window.electronAPI.updateSettings(s);
      setCompanyInfo(s);
      setActiveView('dashboard');
    } catch (error) {
      console.error('Failed to update settings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // ─── Navigation ───────────────────────────────────────────────────────────────
  const navItems = [
    { id: 'dashboard',      label: 'Dashboard',     icon: LayoutDashboard },
    { id: 'inventory',      label: 'Inventaire',    icon: Package },
    { id: 'clients',        label: 'Clients',       icon: Users },
    { id: 'invoices',       label: 'Facturation',   icon: FileText },
    { id: 'monthly-report', label: 'Bilan Mensuel', icon: BarChart3 },
    { id: 'settings',       label: 'Paramètres',    icon: SettingsIcon },
  ];

  // ─── Loading Screen ───────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#0F172A] relative overflow-hidden">
        {/* Animated Background Orbs */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-500/10 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[120px] animate-pulse [animation-delay:2s]"></div>

        <div className="relative z-10 flex flex-col items-center gap-8">
          <div className="relative group">
            {/* Outer Glow Ring */}
            <div className="absolute inset-[-20px] bg-amber-500/20 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000 animate-pulse"></div>
            
            {/* Spinning Rings */}
            <div className="w-32 h-32 border-[1px] border-amber-500/10 rounded-full absolute inset-0 animate-[spin_8s_linear_infinite]"></div>
            <div className="w-32 h-32 border-t-2 border-amber-500 rounded-full animate-[spin_1.5s_cubic-bezier(0.76,0,0.24,1)_infinite] shadow-[0_0_20px_rgba(245,158,11,0.3)]"></div>
            
            <div className="w-32 h-32 flex items-center justify-center bg-white/5 backdrop-blur-xl rounded-full border border-white/10 shadow-2xl">
              <Logo className="text-amber-500 drop-shadow-[0_0_15px_rgba(245,158,11,0.5)] animate-bounce" size={48} />
            </div>
          </div>

          <div className="flex flex-col items-center gap-3">
            <h2 className="text-white font-black text-xl tracking-[0.2em] uppercase bg-clip-text text-transparent bg-gradient-to-r from-white via-amber-200 to-white animate-gradient">
              ETS MAZOUZ
            </h2>
            <div className="flex flex-col items-center gap-1">
              <div className="w-48 h-[2px] bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-amber-400 to-amber-600 w-full animate-[loading_2s_ease-in-out_infinite] origin-left"></div>
              </div>
              <p className="text-slate-500 font-black uppercase tracking-[0.4em] text-[9px] mt-2 animate-pulse">
                Initialisation du système...
              </p>
            </div>
          </div>
        </div>

        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes loading {
            0% { transform: scaleX(0); opacity: 0.1; }
            50% { transform: scaleX(0.7); opacity: 1; }
            100% { transform: scaleX(1); opacity: 0; }
          }
          @keyframes gradient {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
          .animate-gradient {
            background-size: 200% auto;
            animation: gradient 3s linear infinite;
          }
        `}} />
      </div>
    );
  }

  // ─── Main App ─────────────────────────────────────────────────────────────────
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans selection:bg-amber-100 selection:text-amber-900">
      {/* Premium Sidebar */}
      <aside className="w-72 bg-[#0F172A] text-white flex flex-col no-print print:hidden border-r border-white/5">
        <div className="p-8 border-b border-white/5 flex items-center gap-4">
          <div className="bg-gradient-to-br from-amber-400 to-amber-600 p-2.5 rounded-2xl shadow-lg shadow-amber-500/20">
            <Logo className="text-slate-900" size={28} />
          </div>
          <div>
            <h1 className="font-black text-base tracking-tight leading-none text-white">ETS MAZOUZ</h1>
            <p className="text-[10px] text-slate-500 font-black mt-1 uppercase tracking-widest">Enterprise OS</p>
          </div>
        </div>

        <nav className="flex-1 px-6 py-10 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id as View)}
              className={`w-full flex items-center justify-between px-4 py-4 rounded-2xl transition-all duration-300 group ${
                activeView === item.id 
                  ? 'bg-amber-500 text-slate-900 font-bold shadow-2xl shadow-amber-500/30' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-4">
                <item.icon size={20} className={activeView === item.id ? 'text-slate-900' : 'group-hover:text-amber-400 transition-colors'} />
                <span className="text-sm tracking-wide">{item.label}</span>
              </div>
              {activeView === item.id && <ChevronRight size={16} />}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-white/5 space-y-6">
          <button 
            onClick={() => setActiveView('new-invoice')}
            className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:scale-[1.02] active:scale-95 text-slate-900 font-black py-4 px-4 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-amber-500/10"
          >
            <PlusCircle size={20} />
            <span className="text-sm">Créer Facture</span>
          </button>
          
          <div className="flex items-center justify-between px-2 text-slate-500 hover:text-white transition-colors cursor-pointer group">
            <div className="flex items-center gap-3">
              <Database size={18} className="group-hover:text-amber-500 transition-colors" />
              <span className="text-xs font-bold uppercase tracking-wider">Données SQLite</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative print:overflow-visible">
        <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-10 no-print print:hidden z-10">
          <div className="flex items-center gap-6 group">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-amber-500 transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="Recherche intelligente..." 
                className="bg-slate-50 border-none outline-none text-sm w-[400px] pl-12 pr-4 py-3 rounded-2xl focus:ring-2 focus:ring-amber-500/20 focus:bg-white transition-all border border-transparent focus:border-slate-200"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-8">
            <button className="relative text-slate-400 hover:text-slate-900 transition-colors" title="Alertes stock bas">
              <Bell size={20} />
              {products.filter(p => p.quantity < 5).length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 border-2 border-white rounded-full text-[8px] flex items-center justify-center text-white font-bold">
                  {products.filter(p => p.quantity < 5).length}
                </span>
              )}
            </button>
            {isSaving && (
              <div className="flex items-center gap-2 text-amber-600 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-100 animate-pulse">
                <Database size={14} />
                <span className="text-[10px] font-black uppercase tracking-wider">Sauvegarde...</span>
              </div>
            )}
            <div className="h-8 w-[1px] bg-slate-100"></div>
            <div className="flex items-center gap-4">
              <div className="flex flex-col text-right">
                <span className="text-sm font-black text-slate-900 leading-tight uppercase tracking-tighter">H. Mazouz</span>
                <span className="text-[10px] text-amber-600 font-bold tracking-widest uppercase">Directeur Gérant</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center border border-slate-200 shadow-sm overflow-hidden group">
                 <HardHat className="text-slate-800 group-hover:scale-110 transition-transform" size={24} />
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-10 bg-[#F8FAFC]">
          {activeView === 'dashboard'      && <Dashboard products={products} invoices={invoices} clients={clients} />}
          {activeView === 'inventory'      && <Inventory products={products} onAdd={handleAddProduct} onUpdate={handleUpdateProduct} onDelete={handleDeleteProduct} searchQuery={searchQuery} />}
          {activeView === 'clients'        && <Clients clients={clients} onAdd={handleAddClient} onUpdate={handleUpdateClient} onDelete={handleDeleteClient} searchQuery={searchQuery} />}
          {activeView === 'invoices'       && <Invoices invoices={invoices} clients={clients} companyInfo={companyInfo} searchQuery={searchQuery} />}
          {activeView === 'monthly-report' && <MonthlyReport invoices={invoices} clients={clients} />}
          {activeView === 'new-invoice'    && <InvoiceForm products={products} clients={clients} invoices={invoices} onSave={handleAddInvoice} onCancel={() => setActiveView('invoices')} />}
          {activeView === 'settings'       && <Settings initialSettings={companyInfo} onSave={handleUpdateSettings} />}
        </div>
      </main>
    </div>
  );
};

export default App;
