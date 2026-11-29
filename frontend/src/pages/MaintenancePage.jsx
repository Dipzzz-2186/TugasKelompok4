import { useEffect, useState } from 'react';
import { Plus, Upload, FileText, Wrench, X } from 'lucide-react';
import api from '../lib/api';
import { formatIDR, formatDate } from '../lib/format';
import { AppLayout } from '../components/AppLayout';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

export function MaintenancePage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showReportModal, setShowReportModal] = useState(false);
  const [reportForm, setReportForm] = useState({
    item_id: '',
    severity: 'rusak_ringan',
    issue_description: '',
    file: null,
  });

  const [updateTarget, setUpdateTarget] = useState(null);
  const [updateForm, setUpdateForm] = useState({
    status: 'in_repair',
    action_taken: '',
    cost: 0,
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [logRes, itemRes] = await Promise.all([api.get('/maintenance'), api.get('/items')]);
      setLogs(logRes.data);
      setItems(itemRes.data.filter((i) => i.condition_status !== 'dihapuskan'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('item_id', reportForm.item_id);
      fd.append('severity', reportForm.severity);
      fd.append('issue_description', reportForm.issue_description);
      if (reportForm.file) fd.append('photo', reportForm.file);

      await api.post('/maintenance', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setShowReportModal(false);
      setReportForm({ item_id: '', severity: 'rusak_ringan', issue_description: '', file: null });
      loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal melaporkan kerusakan.');
    }
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/maintenance/${updateTarget.id}`, updateForm);
      setUpdateTarget(null);
      loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal memperbarui log pemeliharaan.');
    }
  };

  const canHandle = ['petugas', 'admin'].includes(user?.role);

  return (
    <AppLayout
      title="Pemeliharaan & Penghapusan Barang"
      subtitle="Pelaporan kerusakan aset, catatan servis perbaikan, dan afkir barang"
      actions={
        <button
          onClick={() => setShowReportModal(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111815] hover:bg-[#1E2B25] text-white text-xs font-medium shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Lapor Kerusakan</span>
        </button>
      }
    >
      <div className="space-y-4">
        {loading ? (
          <div className="p-8 surface-card rounded-2xl text-xs text-stone-500">
            Memuat log pemeliharaan...
          </div>
        ) : logs.length === 0 ? (
          <div className="p-12 surface-card rounded-2xl text-center text-sm text-stone-500">
            Belum ada laporan kerusakan atau pemeliharaan barang.
          </div>
        ) : (
          logs.map((m) => (
            <div key={m.id} className="surface-card rounded-2xl overflow-hidden">
              <div className="px-6 py-5 border-b border-stone-200/80 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="font-mono text-[11px] font-semibold text-stone-700 bg-stone-100 px-2 py-0.5 rounded">
                      {m.item_code}
                    </span>
                    <StatusBadge status={m.status} />
                    <StatusBadge status={m.item_condition} />
                    <span className="text-xs text-stone-500">{m.location_name}</span>
                  </div>
                  <h3 className="text-base font-semibold text-stone-900">{m.item_name}</h3>
                  <p className="text-xs text-stone-600 mt-1">{m.issue_description}</p>
                </div>

                <div className="flex items-center gap-2">
                  {canHandle && !['resolved', 'disposed'].includes(m.status) && (
                    <button
                      onClick={() => {
                        setUpdateTarget(m);
                        setUpdateForm({
                          status: m.status === 'reported' ? 'in_repair' : 'resolved',
                          action_taken: m.action_taken || '',
                          cost: m.cost || 0,
                        });
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111815] hover:bg-[#1E2B25] text-white text-xs font-medium"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>Tindak Lanjuti</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-stone-200/80 bg-[#FAFAF8] text-xs">
                <div className="p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 mb-1">
                    Pelapor & Tanggal
                  </div>
                  <div className="text-stone-800 font-medium">{m.reporter_name}</div>
                  <div className="text-stone-500 mt-0.5">{formatDate(m.reported_at)}</div>
                </div>
                <div className="p-4 md:col-span-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 mb-1">
                    Tindakan Perbaikan
                  </div>
                  <p className="text-stone-800">{m.action_taken || '— Menunggu penanganan teknisi'}</p>
                </div>
                <div className="p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 mb-1">
                    Biaya & Foto
                  </div>
                  <div className="font-mono font-semibold text-stone-900">{formatIDR(m.cost)}</div>
                  {m.photo_path && (
                    <a
                      href={m.photo_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-800 hover:underline mt-1"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Lihat Foto</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Lapor Kerusakan */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="surface-card rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-stone-900">Lapor Kerusakan Barang</h3>
              <button onClick={() => setShowReportModal(false)} className="text-stone-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleReportSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Barang / Aset</label>
                <select
                  required
                  value={reportForm.item_id}
                  onChange={(e) => setReportForm({ ...reportForm, item_id: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                >
                  <option value="">-- Pilih Barang --</option>
                  {items.map((it) => (
                    <option key={it.id} value={it.id}>
                      {it.code} — {it.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Tingkat Kerusakan</label>
                <select
                  value={reportForm.severity}
                  onChange={(e) => setReportForm({ ...reportForm, severity: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                >
                  <option value="rusak_ringan">Rusak Ringan (Masih bisa diperbaiki)</option>
                  <option value="rusak_berat">Rusak Berat (Kandidat afkir / hapus)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Deskripsi Kerusakan</label>
                <textarea
                  rows={3}
                  required
                  value={reportForm.issue_description}
                  onChange={(e) => setReportForm({ ...reportForm, issue_description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Foto Kondisi (Opsional)</label>
                <label className="flex items-center gap-2 px-3 py-2 text-xs border border-stone-300 rounded-lg bg-[#FAFAF8] cursor-pointer">
                  <Upload className="w-4 h-4 text-stone-500" />
                  <span className="truncate text-stone-700">
                    {reportForm.file ? reportForm.file.name : 'Unggah foto kerusakan...'}
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => setReportForm({ ...reportForm, file: e.target.files[0] || null })}
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2 text-xs text-stone-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#111815] rounded-lg"
                >
                  Kirim Laporan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tindak Lanjut Perbaikan */}
      {updateTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="surface-card rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-stone-900">
                Penanganan: {updateTarget.item_name}
              </h3>
              <button onClick={() => setUpdateTarget(null)} className="text-stone-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleUpdateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Keputusan / Status</label>
                <select
                  value={updateForm.status}
                  onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                >
                  <option value="in_repair">Sedang Diperbaiki (In Repair)</option>
                  <option value="resolved">Selesai Diperbaiki (Kondisi kembali Baik)</option>
                  <option value="disposed">Hapuskan / Afkir Barang (Stok dinolkan)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Tindakan Perbaikan</label>
                <textarea
                  rows={2}
                  required
                  value={updateForm.action_taken}
                  onChange={(e) => setUpdateForm({ ...updateForm, action_taken: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Biaya Perbaikan (Rp)</label>
                <input
                  type="number"
                  min={0}
                  value={updateForm.cost}
                  onChange={(e) => setUpdateForm({ ...updateForm, cost: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg font-mono"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setUpdateTarget(null)}
                  className="px-4 py-2 text-xs text-stone-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-emerald-800 rounded-lg"
                >
                  Simpan Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
