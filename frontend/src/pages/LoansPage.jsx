import { useEffect, useState } from 'react';
import { Plus, Check, X, RotateCcw } from 'lucide-react';
import api from '../lib/api';
import { formatDate } from '../lib/format';
import { AppLayout } from '../components/AppLayout';
import { StatusBadge } from '../components/StatusBadge';
import { CustomSelect } from '../components/CustomSelect';
import { useAuth } from '../context/AuthContext';

export function LoansPage() {
  const { user } = useAuth();
  const [loans, setLoans] = useState([]);
  const [items, setItems] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [form, setForm] = useState({
    item_id: '',
    location_id: '',
    quantity: 1,
    request_type: 'peminjaman',
    purpose: '',
    borrow_date: new Date().toISOString().slice(0, 10),
    due_date: '',
  });

  const [returnTarget, setReturnTarget] = useState(null);
  const [returnCondition, setReturnCondition] = useState('baik');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [loanRes, itemRes, locRes] = await Promise.all([
        api.get('/loans'),
        api.get('/items'),
        api.get('/master/locations'),
      ]);
      setLoans(loanRes.data);
      setItems(itemRes.data.filter((i) => i.stock_qty > 0 && i.condition_status !== 'dihapuskan'));
      setLocations(locRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const canChooseLocation = ['petugas', 'admin'].includes(user?.role);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/loans', {
        ...form,
        location_id: canChooseLocation ? form.location_id || user?.location_id : user?.location_id,
      });
      setShowCreateModal(false);
      setForm({
        item_id: '',
        location_id: '',
        quantity: 1,
        request_type: 'peminjaman',
        purpose: '',
        borrow_date: new Date().toISOString().slice(0, 10),
        due_date: '',
      });
      loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengajukan permintaan barang.');
    }
  };

  const handleDecision = async (id, decision) => {
    try {
      await api.patch(`/loans/${id}/decision`, { decision });
      loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal memproses permintaan.');
    }
  };

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/loans/${returnTarget.id}/return`, { return_condition: returnCondition });
      setReturnTarget(null);
      loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mencatat pengembalian.');
    }
  };

  const canHandle = canChooseLocation;

  const expectedCategoryType = form.request_type === 'pengambilan' ? 'habis_pakai' : 'aset_tetap';
  const itemOptions = items
    .filter((it) => it.category_type === expectedCategoryType)
    .map((it) => ({
      value: it.id,
      label: `${it.code} — ${it.name}`,
      sublabel: `Tersedia: ${it.stock_qty} ${it.unit_measure}`,
    }));
  const locationOptions = locations.map((l) => ({ value: l.id, label: l.name, sublabel: l.code }));
  const ownLocation = locations.find((l) => String(l.id) === String(user?.location_id));

  return (
    <AppLayout
      title="Peminjaman & Distribusi Barang"
      subtitle="Permintaan pemakaian barang habis pakai, peminjaman aset, dan verifikasi pengembalian"
      actions={
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111815] hover:bg-[#1E2B25] text-white text-xs font-medium shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Ajukan Pinjam / Ambil</span>
        </button>
      }
    >
      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200/80 bg-[#FAFAF8] text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                <th className="py-3.5 px-6">Kode & Barang</th>
                <th className="py-3.5 px-4">Jenis</th>
                <th className="py-3.5 px-4">Pemohon & Lokasi</th>
                <th className="py-3.5 px-4 text-right">Qty</th>
                <th className="py-3.5 px-4">Jadwal</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-stone-500 text-xs">
                    Memuat data peminjaman...
                  </td>
                </tr>
              ) : loans.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-stone-500 text-sm">
                    Belum ada transaksi peminjaman atau distribusi barang.
                  </td>
                </tr>
              ) : (
                loans.map((l) => (
                  <tr key={l.id} className="hover:bg-[#FAFAF8]">
                    <td className="py-4 px-6">
                      <div className="font-mono text-[11px] text-stone-500">{l.loan_code}</div>
                      <div className="font-medium text-stone-900">{l.item_name}</div>
                      <div className="text-xs text-stone-500 mt-0.5">{l.purpose}</div>
                    </td>
                    <td className="py-4 px-4">
                      <StatusBadge status={l.request_type} />
                    </td>
                    <td className="py-4 px-4 text-xs">
                      <div className="font-medium text-stone-900">{l.borrower_name}</div>
                      <div className="text-stone-500">{l.location_name}</div>
                    </td>
                    <td className="py-4 px-4 text-right font-mono text-xs font-semibold tabular-nums">
                      {l.quantity} {l.unit_measure}
                    </td>
                    <td className="py-4 px-4 text-xs text-stone-600">
                      <div>Ambil: {formatDate(l.borrow_date)}</div>
                      {l.due_date && (
                        <div className="text-stone-400">Kembali: {formatDate(l.due_date)}</div>
                      )}
                      {l.return_condition && (
                        <div className="mt-1">
                          <StatusBadge status={l.return_condition} />
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <StatusBadge status={l.status} />
                    </td>
                    <td className="py-4 px-6 text-right">
                      {canHandle && l.status === 'pending' && (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => handleDecision(l.id, 'rejected')}
                            className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700"
                            title="Tolak"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDecision(l.id, 'approved')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-medium"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Serahkan</span>
                          </button>
                        </div>
                      )}

                      {canHandle && l.status === 'approved' && l.request_type === 'peminjaman' && (
                        <button
                          onClick={() => {
                            setReturnTarget(l);
                            setReturnCondition('baik');
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#111815] hover:bg-[#1E2B25] text-white text-xs font-medium"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Terima Kembali</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Ajukan Pinjam / Ambil */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="surface-card rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-stone-900">Permintaan Barang</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-stone-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5">Jenis Transaksi</label>
                <div className="inline-flex p-1 rounded-lg bg-stone-100 border border-stone-200 w-full">
                  {[
                    { value: 'peminjaman', label: 'Peminjaman Aset' },
                    { value: 'pengambilan', label: 'Ambil Habis Pakai' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm({ ...form, request_type: opt.value, item_id: '' })}
                      className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${
                        form.request_type === opt.value
                          ? 'bg-white text-stone-900 shadow-sm'
                          : 'text-stone-600'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Pilih Barang</label>
                <CustomSelect
                  required
                  value={form.item_id}
                  onChange={(val) => setForm({ ...form, item_id: val })}
                  options={itemOptions}
                  placeholder="Pilih barang tersedia..."
                />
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
                    className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-stone-300 rounded-lg font-mono focus:bg-white focus:outline-none focus:border-emerald-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Lokasi Pemakaian</label>
                  {canChooseLocation ? (
                    <CustomSelect
                      required
                      value={form.location_id || user?.location_id || ''}
                      onChange={(val) => setForm({ ...form, location_id: val })}
                      options={locationOptions}
                      placeholder="Pilih lokasi..."
                    />
                  ) : (
                    <input
                      readOnly
                      value={ownLocation?.name || 'Lokasi akun tidak ditemukan'}
                      className="w-full px-3 py-2 text-sm bg-stone-100 border border-stone-300 rounded-lg text-stone-600"
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Tanggal Ambil</label>
                  <input
                    type="date"
                    required
                    value={form.borrow_date}
                    onChange={(e) => setForm({ ...form, borrow_date: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-stone-300 rounded-lg focus:bg-white focus:outline-none focus:border-emerald-800"
                  />
                </div>
                {form.request_type === 'peminjaman' && (
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Batas Kembali</label>
                    <input
                      type="date"
                      required
                      value={form.due_date}
                      onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-stone-300 rounded-lg focus:bg-white focus:outline-none focus:border-emerald-800"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Keperluan</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Kegiatan praktikum / seminar..."
                  value={form.purpose}
                  onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-stone-300 rounded-lg focus:bg-white focus:outline-none focus:border-emerald-800"
                />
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
                  Kirim Permintaan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Pengembalian Aset */}
      {returnTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="surface-card rounded-2xl w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-stone-900">Verifikasi Pengembalian</h3>
              <button onClick={() => setReturnTarget(null)} className="text-stone-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-stone-600 mb-4">
              {returnTarget.item_name} ({returnTarget.quantity} {returnTarget.unit_measure})
            </p>
            <form onSubmit={handleReturnSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5">
                  Kondisi Barang Saat Kembali
                </label>
                <CustomSelect
                  value={returnCondition}
                  onChange={(val) => setReturnCondition(val)}
                  options={[
                    { value: 'baik', label: 'Baik (Siap pakai kembali)' },
                    { value: 'rusak_ringan', label: 'Rusak Ringan' },
                    { value: 'rusak_berat', label: 'Rusak Berat' },
                  ]}
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReturnTarget(null)}
                  className="px-4 py-2 text-xs text-stone-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-emerald-800 rounded-lg"
                >
                  Konfirmasi Kembali
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
