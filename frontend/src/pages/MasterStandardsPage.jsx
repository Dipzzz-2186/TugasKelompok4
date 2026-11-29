import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import api from '../lib/api';
import { AppLayout } from '../components/AppLayout';

export function MasterStandardsPage() {
  const [standards, setStandards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showStdModal, setShowStdModal] = useState(false);
  const [showInstModal, setShowInstModal] = useState(false);

  const [stdForm, setStdForm] = useState({ code: '', name: '', description: '' });
  const [instForm, setInstForm] = useState({
    standard_id: '',
    code: '',
    question: '',
    required_evidence: '',
    weight: 20,
  });

  const loadStandards = async () => {
    setLoading(true);
    try {
      const res = await api.get('/master/standards');
      setStandards(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStandards();
  }, []);

  const handleAddStandard = async (e) => {
    e.preventDefault();
    try {
      await api.post('/master/standards', stdForm);
      setShowStdModal(false);
      setStdForm({ code: '', name: '', description: '' });
      loadStandards();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambah standar.');
    }
  };

  const handleAddInstrument = async (e) => {
    e.preventDefault();
    try {
      await api.post('/master/instruments', instForm);
      setShowInstModal(false);
      setInstForm({ standard_id: '', code: '', question: '', required_evidence: '', weight: 20 });
      loadStandards();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambah instrumen.');
    }
  };

  const handleDeleteInstrument = async (id) => {
    if (!confirm('Hapus instrumen pertanyaan ini?')) return;
    await api.delete(`/master/instruments/${id}`);
    loadStandards();
  };

  return (
    <AppLayout
      title="Standar & Instrumen Mutu"
      subtitle="Master standar penilaian dan daftar butir checklist audit"
      actions={
        <>
          <button
            onClick={() => setShowStdModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-medium text-stone-700"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Standar Baru</span>
          </button>
          <button
            onClick={() => setShowInstModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111815] hover:bg-[#1E2B25] text-white text-xs font-medium shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Instrumen Baru</span>
          </button>
        </>
      }
    >
      <div className="space-y-6">
        {loading ? (
          <div className="p-8 surface-card rounded-2xl text-xs text-stone-500">
            Memuat standar mutu...
          </div>
        ) : (
          standards.map((std) => (
            <div key={std.id} className="surface-card rounded-2xl overflow-hidden">
              <div className="px-6 py-4 bg-[#FAFAF8] border-b border-stone-200/80 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-semibold text-emerald-900 bg-emerald-100/70 border border-emerald-200 px-2 py-0.5 rounded">
                      {std.code}
                    </span>
                    <h3 className="text-sm font-semibold text-stone-900">{std.name}</h3>
                  </div>
                  {std.description && (
                    <p className="text-xs text-stone-500 mt-1">{std.description}</p>
                  )}
                </div>
                <span className="text-xs text-stone-500 font-mono">
                  {std.instruments.length} Butir
                </span>
              </div>

              <div className="divide-y divide-stone-100">
                {std.instruments.length === 0 ? (
                  <div className="p-5 text-xs text-stone-400">
                    Belum ada instrumen pada standar ini.
                  </div>
                ) : (
                  std.instruments.map((inst) => (
                    <div
                      key={inst.id}
                      className="p-5 flex items-start justify-between gap-4 hover:bg-[#FAFAF8]/60 transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="font-mono text-[11px] font-semibold text-stone-700 bg-stone-100 border border-stone-200 px-2 py-0.5 rounded">
                            {inst.code}
                          </span>
                          <span className="text-[11px] font-mono text-stone-500 tabular-nums">
                            Bobot {inst.weight} pts
                          </span>
                        </div>
                        <p className="text-sm text-stone-800 leading-snug">{inst.question}</p>
                        {inst.required_evidence && (
                          <p className="text-xs text-stone-500 mt-1">
                            Bukti wajib: <span className="text-stone-700">{inst.required_evidence}</span>
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteInstrument(inst.id)}
                        className="p-1.5 text-stone-400 hover:text-rose-700 rounded-lg hover:bg-rose-50 transition-colors"
                        title="Hapus instrumen"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Standar */}
      {showStdModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="surface-card rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-stone-900">Tambah Standar Mutu</h3>
              <button onClick={() => setShowStdModal(false)} className="text-stone-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddStandard} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Kode Standar</label>
                <input
                  type="text"
                  required
                  placeholder="STD-04"
                  value={stdForm.code}
                  onChange={(e) => setStdForm({ ...stdForm, code: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Nama Standar</label>
                <input
                  type="text"
                  required
                  placeholder="Standar Sarana & Prasarana"
                  value={stdForm.name}
                  onChange={(e) => setStdForm({ ...stdForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Deskripsi</label>
                <textarea
                  rows={2}
                  value={stdForm.description}
                  onChange={(e) => setStdForm({ ...stdForm, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowStdModal(false)}
                  className="px-4 py-2 text-xs text-stone-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#111815] rounded-lg"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Instrumen */}
      {showInstModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="surface-card rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-stone-900">Tambah Instrumen Audit</h3>
              <button onClick={() => setShowInstModal(false)} className="text-stone-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddInstrument} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Standar Mutu</label>
                <select
                  required
                  value={instForm.standard_id}
                  onChange={(e) => setInstForm({ ...instForm, standard_id: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                >
                  <option value="">-- Pilih Standar --</option>
                  {standards.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} — {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Kode</label>
                  <input
                    type="text"
                    required
                    placeholder="INS-4.1"
                    value={instForm.code}
                    onChange={(e) => setInstForm({ ...instForm, code: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Bobot Skor</label>
                  <input
                    type="number"
                    required
                    value={instForm.weight}
                    onChange={(e) => setInstForm({ ...instForm, weight: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Pertanyaan</label>
                <textarea
                  rows={2}
                  required
                  value={instForm.question}
                  onChange={(e) => setInstForm({ ...instForm, question: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Bukti yang Diminta
                </label>
                <input
                  type="text"
                  value={instForm.required_evidence}
                  onChange={(e) => setInstForm({ ...instForm, required_evidence: e.target.value })}
                  placeholder="Contoh: Dokumen SOP & Daftar Inventaris"
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowInstModal(false)}
                  className="px-4 py-2 text-xs text-stone-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#111815] rounded-lg"
                >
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
