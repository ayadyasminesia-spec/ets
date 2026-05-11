
import React, { useState } from 'react';
import { Users, Plus, Edit2, MapPin, Building2, Trash2 } from 'lucide-react';
import { Client } from '../types';

interface Props {
  clients: Client[];
  onAdd: (c: Client) => void;
  onUpdate: (c: Client) => void;
  onDelete: (id: string) => void;
  searchQuery: string;
}

const Clients: React.FC<Props> = ({ clients, onAdd, onUpdate, onDelete, searchQuery }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: Client = {
      id: editingClient ? editingClient.id : Date.now().toString(),
      name: formData.get('name') as string,
      address: formData.get('address') as string,
      rc: formData.get('rc') as string,
      nis: formData.get('nis') as string,
      nif: formData.get('nif') as string,
    };
    if (editingClient) {
      onUpdate(data);
    } else {
      onAdd(data);
    }
    setIsModalOpen(false);
    setEditingClient(null);
  };

  const handleOpenEdit = (client: Client) => {
    setEditingClient(client);
    setIsModalOpen(true);
  };

  const handleOpenAdd = () => {
    setEditingClient(null);
    setIsModalOpen(true);
  };

  const handleDelete = (client: Client) => {
    if (window.confirm(`Supprimer le client "${client.name}" ?\nCette action est irréversible.`)) {
      onDelete(client.id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Base de données Clients</h2>
          <p className="text-slate-500 text-sm">Gérez vos relations commerciales et partenaires</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-slate-800 transition-colors"
        >
          <Plus size={18} />
          Nouveau Client
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClients.map(client => (
          <div key={client.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow group">
            <div className="flex justify-between items-start mb-4">
              <div className="bg-slate-100 p-3 rounded-xl text-slate-600">
                <Building2 size={24} />
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleOpenEdit(client)}
                  className="p-1.5 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-colors"
                  title="Modifier le client"
                >
                  <Edit2 size={15} />
                </button>
                <button
                  onClick={() => handleDelete(client)}
                  className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                  title="Supprimer le client"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
            <h3 className="font-bold text-slate-900 mb-2 truncate">{client.name}</h3>
            <div className="flex items-start gap-2 text-slate-500 text-xs mb-4">
              <MapPin size={14} className="mt-0.5 shrink-0" />
              <p className="line-clamp-2">{client.address}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-slate-400 uppercase">
              <div className="bg-slate-50 px-2 py-1 rounded">RC: {client.rc}</div>
              <div className="bg-slate-50 px-2 py-1 rounded">NIF: {client.nif}</div>
            </div>
          </div>
        ))}
        {filteredClients.length === 0 && (
          <div className="col-span-full py-20 text-center text-slate-400">
            <Users size={48} className="mx-auto mb-4 opacity-10" />
            <p>Aucun client trouvé</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900">
                {editingClient ? 'Modifier le client' : 'Enregistrer un client'}
              </h3>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Nom / Raison Sociale</label>
                <input name="name" required defaultValue={editingClient?.name ?? ''} className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Adresse complète</label>
                <textarea name="address" required rows={2} defaultValue={editingClient?.address ?? ''} className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"></textarea>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">RC</label>
                  <input name="rc" defaultValue={editingClient?.rc ?? ''} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-amber-500 transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">NIS</label>
                  <input name="nis" defaultValue={editingClient?.nis ?? ''} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-amber-500 transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">NIF</label>
                  <input name="nif" defaultValue={editingClient?.nif ?? ''} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-amber-500 transition-all" />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => { setIsModalOpen(false); setEditingClient(null); }}
                  className="flex-1 py-2.5 font-bold text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-slate-900 text-white py-2.5 rounded-xl font-bold shadow-lg shadow-slate-900/20 hover:bg-slate-800 transition-colors"
                >
                  {editingClient ? 'Enregistrer les modifications' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients;
