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
      subtitle="Master standar penilaian dan daftar pertanyaan checklist audit"
      actions={
        <>
          <button
            onClick={() => setShowStdModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Standar Baru</span>
          </button>
          <button
            onClick={() => setShowInstModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Instrumen Baru</span>
          </button>
        </>
      }
    >
      <div className="space-y-6">
        {loading ? (
          <div className="p-8 bg-white border border-slate-200 rounded-xl text-xs text-slate-500">
            Memuat standar mutu...
          </div>
        ) : (
          standards.map((std) => (
            <div key={std.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-6 py-4 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-teal-800">{std.code}</span>
                    <h3 className="text-sm font-semibold text-slate-900">{std.name}</h3>
                  </div>
                  {std.description && <p className="text-xs text-slate-500 mt-0.5">{std.description}</p>}
                </div>
                <span className="text-xs text-slate-500 font-mono">
                  {std.instruments.length} Instrumen
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {std.instruments.length === 0 ? (
                  <div className="p-5 text-xs text-slate-400">Belum ada instrumen pada standar ini.</div>
                ) : (
                  std.instruments.map((inst) => (
                    <div key={inst.id} className="p-5 flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                            {inst.code}
                          </span>
                          <span className="text-xs font-mono text-slate-500">Bobot: {inst.weight}</span>
                        </div>
                        <p className="text-sm text-slate-800">{inst.question}</p>
                        {inst.required_evidence && (
                          <p className="text-xs text-slate-500 mt-1">
                            Bukti wajib: {inst.required_evidence}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteInstrument(inst.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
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
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">Tambah Standar Mutu</h3>
              <button onClick={() => setShowStdModal(false)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddStandard} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Kode Standar</label>
                <input
                  type="text"
                  required
                  placeholder="STD-04"
                  value={stdForm.code}
                  onChange={(e) => setStdForm({ ...stdForm, code: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Nama Standar</label>
                <input
                  type="text"
                  required
                  placeholder="Standar Sarana & Prasarana"
                  value={stdForm.name}
                  onChange={(e) => setStdForm({ ...stdForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Deskripsi</label>
                <textarea
                  rows={2}
                  value={stdForm.description}
                  onChange={(e) => setStdForm({ ...stdForm, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowStdModal(false)}
                  className="px-4 py-2 text-xs text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg"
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
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">Tambah Instrumen Audit</h3>
              <button onClick={() => setShowInstModal(false)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddInstrument} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Standar Mutu</label>
                <select
                  required
                  value={instForm.standard_id}
                  onChange={(e) => setInstForm({ ...instForm, standard_id: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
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
                  <label className="block text-xs font-medium text-slate-700 mb-1">Kode</label>
                  <input
                    type="text"
                    required
                    placeholder="INS-4.1"
                    value={instForm.code}
                    onChange={(e) => setInstForm({ ...instForm, code: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Bobot Skor</label>
                  <input
                    type="number"
                    required
                    value={instForm.weight}
                    onChange={(e) => setInstForm({ ...instForm, weight: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Pertanyaan</label>
                <textarea
                  rows={2}
                  required
                  value={instForm.question}
                  onChange={(e) => setInstForm({ ...instForm, question: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Bukti yang Diminta
                </label>
                <input
                  type="text"
                  value={instForm.required_evidence}
                  onChange={(e) => setInstForm({ ...instForm, required_evidence: e.target.value })}
                  placeholder="Contoh: Dokumen SOP & Daftar Inventaris"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowInstModal(false)}
                  className="px-4 py-2 text-xs text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg"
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
