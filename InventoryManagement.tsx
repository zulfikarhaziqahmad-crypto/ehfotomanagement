
import React, { useState, useEffect } from 'react';
import { storage } from '../services/storageService';
import { Inventory } from '../types';
import { PackagePlus, Trash2, Edit2, Hash, AlertCircle, Search, X, AlertTriangle } from 'lucide-react';

const InventoryManagement: React.FC = () => {
  const [items, setItems] = useState<Inventory[]>([]);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Inventory | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    item_name: '',
    item_serial_number: '',
    item_category: 'Kamera',
    item_quantity: 1,
    item_condition: 'Baru'
  });

  useEffect(() => {
    const data = storage.getInventory();
    setItems(data);
  }, []);

  const categories = ['all', 'Kamera', 'Lensa', 'Pencahayaan', 'Aksesori', 'Lain-lain'];

  const filteredItems = items.filter(i => {
    const matchesFilter = filter === 'all' || i.item_category === filter;
    const matchesSearch = i.item_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (i.item_serial_number || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleOpenModal = (item: Inventory | null = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        item_name: item.item_name,
        item_serial_number: item.item_serial_number || '',
        item_category: item.item_category,
        item_quantity: item.item_quantity,
        item_condition: item.item_condition
      });
    } else {
      setEditingItem(null);
      setFormData({
        item_name: '',
        item_serial_number: '',
        item_category: 'Kamera',
        item_quantity: 1,
        item_condition: 'Baru'
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    let updatedItems: Inventory[];
    
    if (editingItem) {
      // Update existing item
      updatedItems = items.map(i => 
        i.id === editingItem.id ? { ...formData, id: i.id } : i
      );
    } else {
      // Add new item
      const newId = Date.now().toString(36) + Math.random().toString(36).substring(2);
      const newItem: Inventory = { 
        ...formData, 
        id: newId 
      };
      updatedItems = [...items, newItem];
    }
    
    setItems(updatedItems);
    storage.saveInventory(updatedItems);
    handleCloseModal();
  };

  const initiateDelete = (id: string) => {
    setDeleteConfirmId(id);
  };

  const confirmDelete = () => {
    if (deleteConfirmId) {
      const currentItems = storage.getInventory();
      const updated = currentItems.filter(i => i.id !== deleteConfirmId);
      setItems(updated);
      storage.saveInventory(updated);
      setDeleteConfirmId(null);
    }
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white uppercase tracking-tight">Pengurusan Inventori</h2>
          <p className="text-gray-400">Urus peralatan dan barang syarikat</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 rounded-xl text-white font-black text-sm uppercase flex items-center gap-2 hover:scale-105 transition-all shadow-lg shadow-indigo-500/30"
        >
          <PackagePlus className="w-5 h-5" /> Tambah Item
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {categories.map(c => (
            <button 
              key={c}
              onClick={() => setFilter(c)}
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap border ${
                filter === c ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30' : 'bg-[#1a1a2e] text-gray-400 border-transparent hover:text-white'
              }`}
            >
              {c === 'all' ? 'Semua' : c}
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input 
            type="text"
            placeholder="Cari nama / serial..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl input-dark text-xs font-bold uppercase tracking-wider"
          />
        </div>
      </div>

      <div className="card-dark rounded-2xl overflow-hidden shadow-2xl border border-[#2a2a4a]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#1a1a2e] border-b border-[#2a2a4a]">
              <tr>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Nama Item</th>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Serial No.</th>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Kategori</th>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-center">Qty</th>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Keadaan</th>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-right">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2a2a4a]">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500 italic font-medium uppercase tracking-widest text-[10px]">
                    Tiada item dijumpai.
                  </td>
                </tr>
              ) : (
                filteredItems.map(item => (
                  <tr key={item.id} className="hover:bg-[#1a1a2e]/50 transition-colors group">
                    <td className="px-6 py-4">
                      <p className="text-white font-bold">{item.item_name}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-indigo-400/70 font-mono text-[10px] uppercase tracking-wider">{item.item_serial_number || '-'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded-md text-[10px] font-black uppercase border border-indigo-500/20">
                        {item.item_category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center text-gray-400 font-black">{item.item_quantity}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase border ${
                        item.item_condition === 'Baru' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                        item.item_condition === 'Baik' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      }`}>
                        {item.item_condition}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          type="button"
                          onClick={() => handleOpenModal(item)} 
                          className="p-2 text-indigo-400/60 hover:text-indigo-400 hover:bg-indigo-400/20 rounded-lg transition-all"
                          title="Kemaskini Item"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          type="button"
                          onClick={() => initiateDelete(item.id)} 
                          className="p-2 text-red-500/60 hover:text-red-400 hover:bg-red-400/20 rounded-lg transition-all"
                          title="Padam Item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm card-dark rounded-2xl p-6 border border-red-500/30 shadow-2xl">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4 border border-red-500/20">
                <AlertTriangle className="w-8 h-8 text-red-500" />
              </div>
              <h3 className="text-xl font-black text-white uppercase tracking-tight mb-2">Padam Item?</h3>
              <p className="text-gray-400 text-sm font-medium">Adakah anda pasti mahu memadam item ini? Tindakan ini <span className="text-red-400 font-bold">tidak boleh dikembalikan</span>.</p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-3 rounded-xl bg-[#2a2a4a] text-gray-300 font-bold uppercase text-xs tracking-widest hover:bg-[#3a3a5a] transition-colors"
              >
                Batal
              </button>
              <button 
                onClick={confirmDelete}
                className="flex-1 py-3 rounded-xl bg-red-600 text-white font-bold uppercase text-xs tracking-widest hover:bg-red-700 transition-colors shadow-lg shadow-red-900/20"
              >
                Ya, Padam
              </button>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg card-dark rounded-2xl p-8 animate-in zoom-in-95 border border-[#2a2a4a] shadow-2xl relative">
            <button 
              onClick={handleCloseModal}
              className="absolute top-4 right-4 p-2 text-gray-500 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-black text-white mb-6 uppercase tracking-tight">
              {editingItem ? 'Kemaskini Item' : 'Tambah Item Inventori'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-black text-gray-500 mb-2 uppercase tracking-widest">Nama Item</label>
                <input 
                  type="text" 
                  value={formData.item_name}
                  onChange={(e) => setFormData({...formData, item_name: e.target.value})}
                  required 
                  className="w-full px-4 py-3 rounded-xl input-dark font-medium" 
                  placeholder="cth: Sony A7IV"
                />
              </div>
              <div>
                <label className="block text-xs font-black text-gray-500 mb-2 uppercase tracking-widest flex items-center gap-2">
                  <Hash className="w-3 h-3" /> No. Siri (Serial Number)
                </label>
                <input 
                  type="text" 
                  value={formData.item_serial_number}
                  onChange={(e) => setFormData({...formData, item_serial_number: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl input-dark font-mono text-xs text-indigo-400 uppercase tracking-widest" 
                  placeholder="cth: SN12345678"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-gray-500 mb-2 uppercase tracking-widest">Kategori</label>
                  <select 
                    value={formData.item_category}
                    onChange={(e) => setFormData({...formData, item_category: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl input-dark font-bold text-sm"
                  >
                    <option>Kamera</option>
                    <option>Lensa</option>
                    <option>Pencahayaan</option>
                    <option>Aksesori</option>
                    <option>Lain-lain</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-500 mb-2 uppercase tracking-widest">Kuantiti</label>
                  <input 
                    type="number" 
                    value={formData.item_quantity}
                    onChange={(e) => setFormData({...formData, item_quantity: parseInt(e.target.value) || 0})}
                    required 
                    min="1"
                    className="w-full px-4 py-3 rounded-xl input-dark font-black" 
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-black text-gray-500 mb-2 uppercase tracking-widest">Keadaan</label>
                <select 
                  value={formData.item_condition}
                  onChange={(e) => setFormData({...formData, item_condition: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl input-dark font-bold text-sm"
                >
                  <option>Baru</option>
                  <option>Baik</option>
                  <option>Sederhana</option>
                  <option>Perlu Baiki</option>
                </select>
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  type="button" 
                  onClick={handleCloseModal} 
                  className="flex-1 py-3 rounded-xl bg-[#2a2a4a] text-gray-300 font-black uppercase text-xs tracking-widest hover:text-white transition-all"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black uppercase text-xs tracking-widest shadow-lg shadow-indigo-500/20"
                >
                  {editingItem ? 'Kemaskini' : 'Simpan Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryManagement;
