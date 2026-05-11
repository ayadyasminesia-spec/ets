
import React, { useState, useEffect, useMemo } from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { 
  Package, 
  FileText, 
  Users, 
  DollarSign, 
  ArrowUpRight, 
  AlertCircle,
  Sparkles,
  Zap,
  TrendingUp,
  BrainCircuit,
  // Fix: added missing Plus icon import
  Plus
} from 'lucide-react';
import { Product, Invoice, Client } from '../types';
import { GoogleGenAI } from "@google/genai";

interface Props {
  products: Product[];
  invoices: Invoice[];
  clients: Client[];
}

const Dashboard: React.FC<Props> = ({ products, invoices, clients }) => {
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isLoadingAI, setIsLoadingAI] = useState(false);

  const totalRevenue = invoices.reduce((sum, inv) => sum + inv.totalTTC, 0);
  const lowStockProducts = products.filter(p => p.quantity < 5);
  const lowStockCount = lowStockProducts.length;

  const monthLabels = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
  const currentYear = new Date().getFullYear();

  // Compute real monthly revenue from actual invoices for the current year
  const data = useMemo(() => {
    const monthlyRevenue: number[] = Array(12).fill(0);
    invoices.forEach(inv => {
      const d = new Date(inv.date);
      if (d.getFullYear() === currentYear) {
        monthlyRevenue[d.getMonth()] += inv.totalTTC;
      }
    });
    // Only show months up to the current month (inclusive)
    const currentMonth = new Date().getMonth();
    return monthLabels.slice(0, currentMonth + 1).map((name, i) => ({
      name,
      revenue: monthlyRevenue[i],
    }));
  }, [invoices, currentYear]);

  const getAIInsights = async () => {
    setIsLoadingAI(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `En tant qu'expert en gestion de stock pour Ets Mazouz (pièces de rechange engins), analyse ces données : 
      Stock faible : ${lowStockProducts.map(p => p.designation).join(', ')}. 
      Total revenus : ${totalRevenue} DA. 
      Nombre de clients : ${clients.length}.
      Donne 3 conseils stratégiques courts et professionnels pour optimiser le business ce mois-ci. Réponds en français.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: prompt,
      });
      setAiInsight(response.text || "Analyse indisponible.");
    } catch (err) {
      console.error(err);
      setAiInsight("Impossible de contacter le consultant AI.");
    } finally {
      setIsLoadingAI(false);
    }
  };

  useEffect(() => {
    getAIInsights();
  }, []);

  const StatCard = ({ title, value, icon: Icon, color, trend }: any) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${color} bg-opacity-10`}>
          <Icon className={`${color.replace('bg-', 'text-')}`} size={24} />
        </div>
        {trend && (
          <span className="bg-emerald-50 text-emerald-600 px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1">
            {trend} <ArrowUpRight size={12} />
          </span>
        )}
      </div>
      <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider">{title}</h3>
      <p className="text-2xl font-black text-slate-900 mt-1">{value}</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Top Bar Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Chiffre d'Affaires" value={`${totalRevenue.toLocaleString()} DA`} icon={DollarSign} color="bg-amber-500" trend="+18.2%" />
        <StatCard title="Factures Émises" value={invoices.length} icon={FileText} color="bg-indigo-500" trend="+5" />
        <StatCard title="Base Clients" value={clients.length} icon={Users} color="bg-blue-500" />
        <StatCard title="Alerte Stock" value={lowStockCount} icon={AlertCircle} color={lowStockCount > 0 ? "bg-rose-500" : "bg-emerald-500"} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="font-black text-slate-900 text-lg uppercase tracking-tight">Analyse de Performance</h3>
              <p className="text-slate-400 text-sm font-medium">Revenus réels par mois — {currentYear} (DA)</p>
            </div>
            <div className="flex gap-2">
              <button className="px-3 py-1 text-xs font-bold bg-slate-100 rounded-lg text-slate-600">Mensuel</button>
              <button className="px-3 py-1 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors">Annuel</button>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 600}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 600}} tickFormatter={(value) => `${value/1000}k`} />
                <Tooltip 
                  cursor={{stroke: '#f59e0b', strokeWidth: 2}}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '12px' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#f59e0b" strokeWidth={4} fillOpacity={1} fill="url(#colorRevenue)" animationDuration={2000} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Insight Sidebar */}
        <div className="space-y-6">
          <div className="bg-slate-900 p-8 rounded-3xl shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-500">
              <BrainCircuit size={80} className="text-white" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-amber-500 p-1.5 rounded-lg">
                  <Sparkles size={16} className="text-slate-900" />
                </div>
                <h3 className="text-white font-bold text-sm tracking-widest uppercase">Consultant AI</h3>
              </div>
              
              {isLoadingAI ? (
                <div className="space-y-3 animate-pulse">
                  <div className="h-4 bg-slate-800 rounded w-3/4"></div>
                  <div className="h-4 bg-slate-800 rounded w-full"></div>
                  <div className="h-4 bg-slate-800 rounded w-5/6"></div>
                </div>
              ) : (
                <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-line font-medium italic">
                  "{aiInsight}"
                </div>
              )}

              <button 
                onClick={getAIInsights}
                className="mt-6 w-full py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 border border-white/5"
              >
                <Zap size={14} className="text-amber-400" /> Actualiser l'analyse
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-900 text-sm uppercase">Stock Critique</h3>
              <TrendingUp size={16} className="text-slate-400" />
            </div>
            <div className="space-y-3">
              {lowStockProducts.length > 0 ? (
                lowStockProducts.slice(0, 3).map(p => (
                  <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 group hover:bg-amber-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white border border-slate-100 flex items-center justify-center font-bold text-xs text-amber-600">
                        {p.quantity}
                      </div>
                      <p className="text-xs font-bold text-slate-700 truncate max-w-[120px]">{p.designation}</p>
                    </div>
                    <button className="p-1.5 opacity-0 group-hover:opacity-100 bg-amber-500 rounded text-slate-900 transition-all">
                       <Plus size={12} />
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-slate-400">
                   <p className="text-xs font-medium">Inventaire optimal</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
