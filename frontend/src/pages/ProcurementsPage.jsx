import { useEffect, useState } from 'react';
import { Plus, Upload, FileText, Check, X, PackageCheck } from 'lucide-react';
import api from '../lib/api';
import { formatIDR, formatDate } from '../lib/format';
import { AppLayout } from '../components/AppLayout';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

export function ProcurementsPage() {
  const { user } = useAuth();
  const [procurements, setProcurements] = useState([]);
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [form, setForm] = useState({
    item_name: '',
    category_id: '',
    location_id: '',
    quantity: 1,
    estimated_unit_price: 0,
    reason: '',
    file: null,
  });

  const [receiveTarget, setReceiveTarget] = useState(null);
  const [receiveForm, setReceiveForm] = useState({
    mode: 'new',
    existing_item_id: '',
    item_code: '',
    unit_measure: 'Unit',
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [procRes, catRes, locRes, itemRes] = await Promise.all([
        api.get('/procurements'),
        api.get('/master/categories'),
        api.get('/master/locations'),
        api.get('/items'),
      ]);
      setProcurements(procRes.data);
      setCategories(catRes.data);
      setLocations(locRes.data);
      setItems(itemRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('item_name', form.item_name);
      fd.append('category_id', form.category_id);
      fd.append('location_id', form.location_id || user?.location_id || '');
      fd.append('quantity', form.quantity);
      fd.append('estimated_unit_price', form.estimated_unit_price);
      fd.append('reason', form.reason);
      if (form.file) fd.append('attachment', form.file);

      await api.post('/procurements', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setShowCreateModal(false);
      setForm({
        item_name: '',
        category_id: '',
        location_id: '',
        quantity: 1,
        estimated_unit_price: 0,
        reason: '',
        file: null,
      });
      loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengajukan pengadaan.');
    }
  };

  const handleDecision = async (id, decision) => {
    try {
      await api.patch(`/procurements/${id}/decision`, { decision });
      loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal memproses keputusan.');
    }
  };

  const handleReceive = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/procurements/${receiveTarget.id}/receive`, {
        existing_item_id: receiveForm.mode === 'existing' ? receiveForm.existing_item_id : null,
        item_code: receiveForm.mode === 'new' ? receiveForm.item_code : null,
        unit_measure: receiveForm.unit_measure,
      });
      setReceiveTarget(null);
      loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menerima barang ke gudang.');
    }
  };

  const canApprove = ['pimpinan', 'admin'].includes(user?.role);
  const canReceive = ['petugas', 'admin'].includes(user?.role);

  const filtered = filter === 'all' ? procurements : procurements.filter((p) => p.status === filter);

  return (
    <AppLayout
      title="Pengadaan Barang"
      subtitle="Pengajuan kebutuhan baru, persetujuan pimpinan, dan penerimaan ke gudang"
      actions={
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111815] hover:bg-[#1E2B25] text-white text-xs font-medium shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Ajukan Pengadaan</span>
        </button>
      }
    >
      {/* Status Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { key: 'all', label: 'Semua' },
          { key: 'pending', label: 'Menunggu Approval' },
          { key: 'approved', label: 'Siap Diterima' },
          { key: 'received', label: 'Sudah Masuk Stok' },
          { key: 'rejected', label: 'Ditolak' },
        ].map((t) => {
          const active = filter === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setFilter(t.key)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
                active
                  ? 'bg-[#111815] text-white border-[#111815]'
                  : 'bg-white text-stone-600 border-stone-200 hover:border-stone-300'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="p-8 surface-card rounded-2xl text-xs text-stone-500">
            Memuat data pengadaan...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 surface-card rounded-2xl text-center text-sm text-stone-500">
            Belum ada pengajuan pengadaan pada status ini.
          </div>
        ) : (
          filtered.map((p) => (
            <div key={p.id} className="surface-card rounded-2xl p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-stone-100">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="font-mono text-[11px] font-semibold text-stone-700 bg-stone-100 px-2 py-0.5 rounded">
                      {p.request_code}
                    </span>
                    <StatusBadge status={p.status} />
                    <span className="text-xs text-stone-500">
                      {p.category_name} · {p.location_name}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-stone-900">
                    {p.item_name}{' '}
                    <span className="font-mono text-sm text-emerald-800">× {p.quantity}</span>
                  </h3>
                  <p className="text-xs text-stone-600 mt-1">{p.reason}</p>
                </div>

                <div className="text-right">
                  <div className="text-[11px] text-stone-400">Estimasi Total</div>
                  <div className="font-mono text-sm font-semibold text-stone-900 tabular-nums">
                    {formatIDR(Number(p.estimated_unit_price) * Number(p.quantity))}
                  </div>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-4 text-stone-500">
                  <span>Pemohon: <strong className="text-stone-800">{p.requester_name}</strong></span>
                  <span>Tanggal: {formatDate(p.created_at)}</span>
                  {p.attachment_path && (
                    <a
                      href={p.attachment_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-800 hover:underline font-medium"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{p.attachment_name}</span>
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {canApprove && p.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleDecision(p.id, 'rejected')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 font-medium"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Tolak</span>
                      </button>
                      <button
                        onClick={() => handleDecision(p.id, 'approved')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white font-medium"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Setujui</span>
                      </button>
                    </>
                  )}

                  {canReceive && p.status === 'approved' && (
                    <button
                      onClick={() => {
                        setReceiveTarget(p);
                        setReceiveForm({
                          mode: 'new',
                          existing_item_id: '',
                          item_code: `BRG-${String(Date.now()).slice(-4)}`,
                          unit_measure: 'Unit',
                        });
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#111815] hover:bg-[#1E2B25] text-white font-medium"
                    >
                      <PackageCheck className="w-3.5 h-3.5" />
                      <span>Terima ke Gudang</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Ajukan Pengadaan */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="surface-card rounded-2xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-stone-900">Ajukan Pengadaan Barang</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-stone-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Nama Barang</label>
                <input
                  type="text"
                  required
                  value={form.item_name}
                  onChange={(e) => setForm({ ...form, item_name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Kategori</label>
                  <select
                    required
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                  >
                    <option value="">-- Pilih --</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Unit / Lokasi Tujuan</label>
                  <select
                    required
                    value={form.location_id || user?.location_id || ''}
                    onChange={(e) => setForm({ ...form, location_id: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                  >
                    <option value="">-- Pilih --</option>
                    {locations.map((l) => (
                      <option key={l.id} value={l.id}>{l.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Jumlah</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Estimasi Harga/Unit (Rp)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.estimated_unit_price}
                    onChange={(e) => setForm({ ...form, estimated_unit_price: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Alasan / Urgensi</label>
                <textarea
                  rows={2}
                  required
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Lampiran RAB / Surat (Opsional)</label>
                <label className="flex items-center gap-2 px-3 py-2 text-xs border border-stone-300 rounded-lg bg-[#FAFAF8] cursor-pointer">
                  <Upload className="w-4 h-4 text-stone-500" />
                  <span className="truncate text-stone-700">
                    {form.file ? form.file.name : 'Pilih dokumen pendukung...'}
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => setForm({ ...form, file: e.target.files[0] || null })}
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs text-stone-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#111815] rounded-lg"
                >
                  Kirim Pengajuan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Penerimaan Barang ke Gudang */}
      {receiveTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="surface-card rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-stone-900">Terima Barang ke Inventaris</h3>
              <button onClick={() => setReceiveTarget(null)} className="text-stone-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-stone-600 mb-4">
              Barang: <strong>{receiveTarget.item_name}</strong> ({receiveTarget.quantity} unit)
            </p>
            <form onSubmit={handleReceive} className="space-y-4">
              <div className="inline-flex p-1 rounded-lg bg-stone-100 border border-stone-200 w-full">
                {[
                  { key: 'new', label: 'Daftarkan Barang Baru' },
                  { key: 'existing', label: 'Tambah ke Barang Ada' },
                ].map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setReceiveForm({ ...receiveForm, mode: m.key })}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${
                      receiveForm.mode === m.key ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {receiveForm.mode === 'existing' ? (
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Pilih Barang di Katalog</label>
                  <select
                    required
                    value={receiveForm.existing_item_id}
                    onChange={(e) => setReceiveForm({ ...receiveForm, existing_item_id: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                  >
                    <option value="">-- Pilih Barang --</option>
                    {items.map((it) => (
                      <option key={it.id} value={it.id}>
                        {it.code} — {it.name} (Stok: {it.stock_qty})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Kode Aset Baru</label>
                    <input
                      type="text"
                      required
                      value={receiveForm.item_code}
                      onChange={(e) => setReceiveForm({ ...receiveForm, item_code: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Satuan</label>
                    <input
                      type="text"
                      required
                      value={receiveForm.unit_measure}
                      onChange={(e) => setReceiveForm({ ...receiveForm, unit_measure: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReceiveTarget(null)}
                  className="px-4 py-2 text-xs text-stone-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-emerald-800 rounded-lg"
                >
                  Konfirmasi Penerimaan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
