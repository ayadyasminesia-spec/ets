
import React, { useState } from 'react';
import { Package, Plus, Search, Edit2, Trash2, Filter, Printer } from 'lucide-react';
import { Product } from '../types';

interface Props {
  products: Product[];
  onAdd: (p: Product) => void;
  onUpdate: (p: Product) => void;
  onDelete: (id: string) => void;
  searchQuery: string;
}

const Inventory: React.FC<Props> = ({ products, onAdd, onUpdate, onDelete, searchQuery }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const filteredProducts = products.filter(p => 
    p.designation.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      id: editingProduct ? editingProduct.id : Date.now().toString(),
      designation: formData.get('designation') as string,
      category: formData.get('category') as string,
      quantity: Number(formData.get('quantity')),
      unitPriceTTC: Number(formData.get('price')),
    };

    if (editingProduct) onUpdate(data);
    else onAdd(data);

    setIsModalOpen(false);
    setEditingProduct(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Stock & Pièces</h2>
          <p className="text-slate-500 text-sm">Gérez vos pièces de rechange et équipements</p>
        </div>
        <div className="flex gap-3 no-print">
          <button 
            onClick={() => window.print()}
            className="bg-white text-slate-900 border border-slate-200 px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-slate-50 transition-colors shadow-sm"
          >
            <Printer size={18} />
            Imprimer l'état
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/10"
          >
            <Plus size={18} />
            Ajouter une pièce
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Désignation</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Catégorie</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Quantité</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Prix Unit. TTC</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right no-print">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredProducts.map(p => (
              <tr key={p.id} className="hover:bg-slate-50 transition-colors group">
                <td className="px-6 py-4 font-medium text-slate-900 max-w-xs truncate">{p.designation}</td>
                <td className="px-6 py-4">
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                    {p.category}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`font-bold ${p.quantity < 5 ? 'text-rose-600' : 'text-slate-700'}`}>
                    {p.quantity}
                  </span>
                </td>
                <td className="px-6 py-4 font-medium text-slate-700">{p.unitPriceTTC.toLocaleString()} DA</td>
                <td className="px-6 py-4 text-right space-x-2 no-print">
                  <button 
                    onClick={() => { setEditingProduct(p); setIsModalOpen(true); }}
                    className="p-2 text-slate-400 hover:text-amber-600 transition-colors"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Supprimer "${p.designation}" du stock ?\nCette action est irréversible.`)) {
                        onDelete(p.id);
                      }
                    }}
                    className="p-2 text-slate-400 hover:text-rose-600 transition-colors"
                    title="Supprimer le produit"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900">
                {editingProduct ? 'Modifier la pièce' : 'Nouvelle pièce de rechange'}
              </h3>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Désignation complète</label>
                <input 
                  name="designation"
                  defaultValue={editingProduct?.designation}
                  required
                  placeholder="ex: COURONNE T6-101 DIAMANTEE SERTIE"
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Catégorie</label>
                  <input 
                    name="category"
                    defaultValue={editingProduct?.category || 'Géotechnique'}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Quantité Stock</label>
                  <input 
                    name="quantity"
                    type="number"
                    defaultValue={editingProduct?.quantity || 0}
                    required
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Prix Unitaire TTC (DA)</label>
                <input 
                  name="price"
                  type="number"
                  defaultValue={editingProduct?.unitPriceTTC || 0}
                  required
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Annuler
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-amber-500 font-bold text-slate-900 hover:bg-amber-400 transition-colors shadow-lg shadow-amber-500/20"
                >
                  Confirmer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
