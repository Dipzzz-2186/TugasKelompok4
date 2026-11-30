import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import api from '../lib/api';
import { AppLayout } from '../components/AppLayout';
import { StatusBadge } from '../components/StatusBadge';
import { CustomSelect } from '../components/CustomSelect';

export function MasterLocationsPage() {
  const [locations, setLocations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showLocModal, setShowLocModal] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);

  const [locForm, setLocForm] = useState({ code: '', name: '', pic_name: '' });
  const [catForm, setCatForm] = useState({ code: '', name: '', type: 'aset_tetap' });

  const loadData = async () => {
    try {
      const [locRes, catRes] = await Promise.all([
        api.get('/master/locations'),
        api.get('/master/categories'),
      ]);
      setLocations(locRes.data);
      setCategories(catRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddLocation = async (e) => {
    e.preventDefault();
    try {
      await api.post('/master/locations', locForm);
      setShowLocModal(false);
      setLocForm({ code: '', name: '', pic_name: '' });
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambah lokasi.');
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/master/categories', catForm);
      setShowCatModal(false);
      setCatForm({ code: '', name: '', type: 'aset_tetap' });
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambah kategori.');
    }
  };

  const handleDeleteLocation = async (id) => {
    if (!confirm('Hapus lokasi ini?')) return;
    try {
      await api.delete(`/master/locations/${id}`);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Lokasi masih digunakan.');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!confirm('Hapus kategori ini?')) return;
    try {
      await api.delete(`/master/categories/${id}`);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Kategori masih digunakan.');
    }
  };

  return (
    <AppLayout
      title="Lokasi & Kategori Barang"
      subtitle="Master penempatan unit/ruangan dan klasifikasi barang"
      actions={
        <>
          <button
            onClick={() => setShowCatModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-medium text-stone-700"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Kategori Baru</span>
          </button>
          <button
            onClick={() => setShowLocModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111815] hover:bg-[#1E2B25] text-white text-xs font-medium shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Lokasi Baru</span>
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-stone-200/80 bg-[#FAFAF8]">
            <h2 className="text-sm font-semibold text-stone-900">Daftar Lokasi / Unit Kerja</h2>
          </div>
          <div className="divide-y divide-stone-100">
            {locations.map((l) => (
              <div key={l.id} className="p-4 px-6 flex items-center justify-between">
                <div>
                  <div className="font-mono text-xs font-semibold text-emerald-800">{l.code}</div>
                  <div className="text-sm font-medium text-stone-900 mt-0.5">{l.name}</div>
                  {l.pic_name && <div className="text-xs text-stone-500">PIC: {l.pic_name}</div>}
                </div>
                <button
                  onClick={() => handleDeleteLocation(l.id)}
                  className="p-1.5 text-stone-400 hover:text-rose-700 rounded-lg hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-stone-200/80 bg-[#FAFAF8]">
            <h2 className="text-sm font-semibold text-stone-900">Kategori Barang</h2>
          </div>
          <div className="divide-y divide-stone-100">
            {categories.map((c) => (
              <div key={c.id} className="p-4 px-6 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-stone-700">{c.code}</span>
                    <StatusBadge status={c.type} />
                  </div>
                  <div className="text-sm font-medium text-stone-900 mt-1">{c.name}</div>
                </div>
                <button
                  onClick={() => handleDeleteCategory(c.id)}
                  className="p-1.5 text-stone-400 hover:text-rose-700 rounded-lg hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Lokasi */}
      {showLocModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="surface-card rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-stone-900">Tambah Lokasi Baru</h3>
              <button onClick={() => setShowLocModal(false)} className="text-stone-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddLocation} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Kode Lokasi</label>
                <input
                  type="text"
                  required
                  placeholder="LAB-TI"
                  value={locForm.code}
                  onChange={(e) => setLocForm({ ...locForm, code: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-stone-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Nama Lokasi / Unit</label>
                <input
                  type="text"
                  required
                  value={locForm.name}
                  onChange={(e) => setLocForm({ ...locForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Penanggung Jawab (PIC)</label>
                <input
                  type="text"
                  value={locForm.pic_name}
                  onChange={(e) => setLocForm({ ...locForm, pic_name: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-stone-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowLocModal(false)} className="px-4 py-2 text-xs text-stone-600">
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 text-xs font-medium text-white bg-[#111815] rounded-lg">
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Kategori */}
      {showCatModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="surface-card rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-stone-900">Tambah Kategori Barang</h3>
              <button onClick={() => setShowCatModal(false)} className="text-stone-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Kode Kategori</label>
                <input
                  type="text"
                  required
                  placeholder="KND"
                  value={catForm.code}
                  onChange={(e) => setCatForm({ ...catForm, code: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-stone-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Nama Kategori</label>
                <input
                  type="text"
                  required
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Jenis Barang</label>
                <CustomSelect
                  value={catForm.type}
                  onChange={(val) => setCatForm({ ...catForm, type: val })}
                  options={[
                    { value: 'aset_tetap', label: 'Aset Tetap', sublabel: 'Dapat dipinjam & dipelihara' },
                    { value: 'habis_pakai', label: 'Habis Pakai', sublabel: 'Stok keluar permanen' },
                  ]}
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowCatModal(false)} className="px-4 py-2 text-xs text-stone-600">
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 text-xs font-medium text-white bg-[#111815] rounded-lg">
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
