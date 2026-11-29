import { useEffect, useState } from 'react';
import { Plus, History, SlidersHorizontal, X } from 'lucide-react';
import api from '../lib/api';
import { formatIDR, formatDate } from '../lib/format';
import { AppLayout } from '../components/AppLayout';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

export function ItemsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [filterCat, setFilterCat] = useState('');
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [loading, setLoading] = useState(true);

  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({
    code: '',
    name: '',
    category_id: '',
    location_id: '',
    unit_measure: 'Unit',
    stock_qty: 1,
    min_stock: 2,
    unit_price: 0,
    acquisition_date: '',
  });

  const [movementItem, setMovementItem] = useState(null);
  const [movements, setMovements] = useState([]);

  const [adjustItem, setAdjustItem] = useState(null);
  const [adjustForm, setAdjustForm] = useState({
    location_id: '',
    condition_status: 'baik',
    stock_delta: 0,
    note: '',
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterCat) params.category_id = filterCat;
      if (onlyLowStock) params.low_stock = 'true';

      const [itemRes, catRes, locRes] = await Promise.all([
        api.get('/items', { params }),
        api.get('/master/categories'),
        api.get('/master/locations'),
      ]);
      setItems(itemRes.data);
      setCategories(catRes.data);
      setLocations(locRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [filterCat, onlyLowStock]);

  const handleAddItem = async (e) => {
    e.preventDefault();
    try {
      await api.post('/items', addForm);
      setShowAddModal(false);
      setAddForm({
        code: '',
        name: '',
        category_id: '',
        location_id: '',
        unit_measure: 'Unit',
        stock_qty: 1,
        min_stock: 2,
        unit_price: 0,
        acquisition_date: '',
      });
      loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambah barang.');
    }
  };

  const openMovements = async (item) => {
    setMovementItem(item);
    try {
      const res = await api.get(`/items/${item.id}/movements`);
      setMovements(res.data);
    } catch {
      setMovements([]);
    }
  };

  const openAdjust = (item) => {
    setAdjustItem(item);
    setAdjustForm({
      location_id: item.location_id,
      condition_status: item.condition_status,
      stock_delta: 0,
      note: '',
    });
  };

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/items/${adjustItem.id}`, adjustForm);
      setAdjustItem(null);
      loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal memperbarui data barang.');
    }
  };

  const canManage = ['admin', 'petugas'].includes(user?.role);

  return (
    <AppLayout
      title="Inventaris & Katalog Barang"
      subtitle="Daftar aset tetap dan persediaan habis pakai beserta kartu mutasi"
      actions={
        canManage && (
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111815] hover:bg-[#1E2B25] text-white text-xs font-medium shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Registrasi Barang</span>
          </button>
        )
      }
    >
      {/* Filters */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            className="px-3 py-2 text-xs font-medium bg-white border border-stone-200 rounded-lg text-stone-700"
          >
            <option value="">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => setOnlyLowStock(!onlyLowStock)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
              onlyLowStock
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
            }`}
          >
            Stok Menipis Saja
          </button>
        </div>

        <div className="text-xs font-mono text-stone-500">{items.length} Barang ditampilkan</div>
      </div>

      {/* Items Table */}
      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200/80 bg-[#FAFAF8] text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                <th className="py-3.5 px-6">Kode & Nama Barang</th>
                <th className="py-3.5 px-4">Kategori</th>
                <th className="py-3.5 px-4">Lokasi</th>
                <th className="py-3.5 px-4 text-right">Stok</th>
                <th className="py-3.5 px-4 text-right">Harga Satuan</th>
                <th className="py-3.5 px-4">Kondisi</th>
                <th className="py-3.5 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-stone-500 text-xs">
                    Memuat katalog barang...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-stone-500 text-sm">
                    Tidak ada data barang yang sesuai filter.
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const isLow = item.stock_qty <= item.min_stock && item.condition_status !== 'dihapuskan';
                  return (
                    <tr key={item.id} className="hover:bg-[#FAFAF8] transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-mono text-[11px] font-semibold text-emerald-800">
                          {item.code}
                        </div>
                        <div className="font-medium text-stone-900">{item.name}</div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-xs text-stone-800">{item.category_name}</div>
                        <div className="mt-1">
                          <StatusBadge status={item.category_type} />
                        </div>
                      </td>
                      <td className="py-4 px-4 text-xs text-stone-600">{item.location_name}</td>
                      <td className="py-4 px-4 text-right font-mono text-xs tabular-nums">
                        <span className={isLow ? 'font-bold text-rose-700' : 'font-semibold text-stone-900'}>
                          {item.stock_qty} {item.unit_measure}
                        </span>
                        <div className="text-[10px] text-stone-400">Min: {item.min_stock}</div>
                      </td>
                      <td className="py-4 px-4 text-right font-mono text-xs text-stone-700 tabular-nums">
                        {formatIDR(item.unit_price)}
                      </td>
                      <td className="py-4 px-4">
                        <StatusBadge status={item.condition_status} />
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => openMovements(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white hover:border-stone-400 text-xs font-medium text-stone-700"
                            title="Kartu Mutasi Barang"
                          >
                            <History className="w-3.5 h-3.5" />
                            <span>Mutasi</span>
                          </button>
                          {canManage && (
                            <button
                              onClick={() => openAdjust(item)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white hover:border-emerald-800 text-xs font-medium text-stone-700"
                              title="Mutasi Lokasi / Opname Stok"
                            >
                              <SlidersHorizontal className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Registrasi Barang */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="surface-card rounded-2xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-stone-900">Registrasi Barang Baru</h3>
              <button onClick={() => setShowAddModal(false)} className="text-stone-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddItem} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Kode Aset / SKU</label>
                  <input
                    type="text"
                    required
                    placeholder="AST-ELK-009"
                    value={addForm.code}
                    onChange={(e) => setAddForm({ ...addForm, code: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Satuan</label>
                  <input
                    type="text"
                    required
                    placeholder="Unit / Rim / Paket"
                    value={addForm.unit_measure}
                    onChange={(e) => setAddForm({ ...addForm, unit_measure: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Nama Barang</label>
                <input
                  type="text"
                  required
                  value={addForm.name}
                  onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Kategori</label>
                  <select
                    required
                    value={addForm.category_id}
                    onChange={(e) => setAddForm({ ...addForm, category_id: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                  >
                    <option value="">-- Pilih --</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Lokasi Penempatan</label>
                  <select
                    required
                    value={addForm.location_id}
                    onChange={(e) => setAddForm({ ...addForm, location_id: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                  >
                    <option value="">-- Pilih --</option>
                    {locations.map((l) => (
                      <option key={l.id} value={l.id}>{l.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Stok Awal</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={addForm.stock_qty}
                    onChange={(e) => setAddForm({ ...addForm, stock_qty: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Stok Minimum</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={addForm.min_stock}
                    onChange={(e) => setAddForm({ ...addForm, min_stock: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Harga Satuan (Rp)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={addForm.unit_price}
                    onChange={(e) => setAddForm({ ...addForm, unit_price: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs text-stone-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#111815] rounded-lg"
                >
                  Simpan Barang
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Kartu Mutasi */}
      {movementItem && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="surface-card rounded-2xl w-full max-w-xl p-6 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div>
                <div className="text-xs font-mono text-emerald-800">{movementItem.code}</div>
                <h3 className="text-base font-semibold text-stone-900">
                  Kartu Mutasi: {movementItem.name}
                </h3>
              </div>
              <button onClick={() => setMovementItem(null)} className="text-stone-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto divide-y divide-stone-100 mt-3 flex-1">
              {movements.length === 0 ? (
                <div className="py-8 text-center text-xs text-stone-500">
                  Belum ada catatan mutasi untuk barang ini.
                </div>
              ) : (
                movements.map((m) => (
                  <div key={m.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <StatusBadge status={m.movement_type} />
                        <span className="font-mono text-stone-400">{formatDate(m.created_at)}</span>
                      </div>
                      <div className="text-stone-800">{m.reference_note}</div>
                      <div className="text-[11px] text-stone-400 mt-0.5">
                        Oleh: {m.performer_name || 'Sistem'}
                      </div>
                    </div>
                    <span
                      className={`font-mono text-sm font-semibold tabular-nums ${
                        m.quantity_change > 0
                          ? 'text-emerald-800'
                          : m.quantity_change < 0
                            ? 'text-rose-700'
                            : 'text-stone-500'
                      }`}
                    >
                      {m.quantity_change > 0 ? `+${m.quantity_change}` : m.quantity_change}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Penyesuaian / Mutasi Lokasi */}
      {adjustItem && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="surface-card rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-stone-900">
                Opname & Mutasi: {adjustItem.name}
              </h3>
              <button onClick={() => setAdjustItem(null)} className="text-stone-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAdjustSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Pindah Lokasi</label>
                <select
                  value={adjustForm.location_id}
                  onChange={(e) => setAdjustForm({ ...adjustForm, location_id: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                >
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>{l.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Kondisi Barang</label>
                <select
                  value={adjustForm.condition_status}
                  onChange={(e) => setAdjustForm({ ...adjustForm, condition_status: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                >
                  <option value="baik">Baik</option>
                  <option value="rusak_ringan">Rusak Ringan</option>
                  <option value="rusak_berat">Rusak Berat</option>
                  <option value="dihapuskan">Dihapuskan</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Penyesuaian Stok (+ / -)
                </label>
                <input
                  type="number"
                  value={adjustForm.stock_delta}
                  onChange={(e) => setAdjustForm({ ...adjustForm, stock_delta: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Catatan</label>
                <input
                  type="text"
                  placeholder="Alasan opname / pemindahan..."
                  value={adjustForm.note}
                  onChange={(e) => setAdjustForm({ ...adjustForm, note: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAdjustItem(null)}
                  className="px-4 py-2 text-xs text-stone-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#111815] rounded-lg"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
