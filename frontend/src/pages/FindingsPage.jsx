import { useEffect, useState } from 'react';
import { FileText, CheckCircle2, RotateCcw, Upload, X } from 'lucide-react';
import api from '../lib/api';
import { AppLayout } from '../components/AppLayout';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

export function FindingsPage() {
  const { user } = useAuth();
  const [findings, setFindings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFinding, setSelectedFinding] = useState(null);
  const [followUpForm, setFollowUpForm] = useState({
    root_cause: '',
    corrective_plan: '',
    file: null,
  });
  const [submitting, setSubmitting] = useState(false);

  const loadFindings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/findings');
      setFindings(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFindings();
  }, []);

  const openFollowUpModal = (finding) => {
    setSelectedFinding(finding);
    setFollowUpForm({
      root_cause: finding.root_cause || '',
      corrective_plan: finding.corrective_plan || '',
      file: null,
    });
  };

  const handleFollowUpSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('root_cause', followUpForm.root_cause);
      formData.append('corrective_plan', followUpForm.corrective_plan);
      if (followUpForm.file) {
        formData.append('evidence', followUpForm.file);
      }
      await api.put(`/findings/${selectedFinding.id}/follow-up`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSelectedFinding(null);
      loadFindings();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengirim tindak lanjut.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (findingId, action) => {
    try {
      await api.put(`/findings/${findingId}/verify`, { action });
      loadFindings();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal memverifikasi temuan.');
    }
  };

  const isAuditee = user?.role === 'auditee' || user?.role === 'admin';
  const isAuditor = user?.role === 'auditor' || user?.role === 'admin';

  return (
    <AppLayout
      title="Temuan & Tindak Lanjut (PTK)"
      subtitle="Daftar ketidaksesuaian hasil audit beserta status perbaikan unit"
    >
      <div className="space-y-4">
        {loading ? (
          <div className="p-8 bg-white border border-slate-200 rounded-xl text-xs text-slate-500">
            Memuat daftar temuan...
          </div>
        ) : findings.length === 0 ? (
          <div className="p-12 bg-white border border-slate-200 rounded-xl text-center text-sm text-slate-500">
            Tidak ada temuan audit saat ini.
          </div>
        ) : (
          findings.map((f) => (
            <div key={f.id} className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <StatusBadge status={f.category} />
                    <StatusBadge status={f.status} />
                    <span className="text-xs font-mono text-slate-500">{f.instrument_code}</span>
                    <span className="text-xs text-slate-500">• {f.unit_name}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900">{f.description}</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Auditor: {f.auditor_name}
                    {f.due_date ? ` • Tenggat: ${new Date(f.due_date).toLocaleDateString('id-ID')}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {isAuditee && f.status !== 'closed' && (
                    <button
                      onClick={() => openFollowUpModal(f)}
                      className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium"
                    >
                      {f.status === 'submitted' ? 'Ubah Tindak Lanjut' : 'Isi Tindak Lanjut'}
                    </button>
                  )}

                  {isAuditor && f.status === 'submitted' && (
                    <>
                      <button
                        onClick={() => handleVerify(f.id, 'reject')}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-medium"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Tolak</span>
                      </button>
                      <button
                        onClick={() => handleVerify(f.id, 'approve')}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-medium"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Verifikasi & Tutup</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Follow-up details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 text-xs">
                <div>
                  <div className="font-medium text-slate-500 mb-1">Akar Masalah</div>
                  <p className="text-slate-800">{f.root_cause || '— Belum diisi Auditee'}</p>
                </div>
                <div>
                  <div className="font-medium text-slate-500 mb-1">Rencana / Tindakan Perbaikan</div>
                  <p className="text-slate-800">{f.corrective_plan || '— Belum diisi Auditee'}</p>
                </div>
                <div>
                  <div className="font-medium text-slate-500 mb-1">Bukti Perbaikan</div>
                  {f.corrective_evidence_path ? (
                    <a
                      href={f.corrective_evidence_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-teal-700 hover:underline font-medium"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{f.corrective_evidence_name}</span>
                    </a>
                  ) : (
                    <span className="text-slate-400">Belum ada bukti perbaikan</span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Follow-Up Modal */}
      {selectedFinding && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-900">Tindak Lanjut Temuan (PTK)</h3>
              <button
                onClick={() => setSelectedFinding(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFollowUpSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Akar Masalah</label>
                <textarea
                  rows={2}
                  required
                  value={followUpForm.root_cause}
                  onChange={(e) => setFollowUpForm({ ...followUpForm, root_cause: e.target.value })}
                  placeholder="Apa penyebab utama terjadinya ketidaksesuaian?"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Tindakan Perbaikan yang Dilakukan
                </label>
                <textarea
                  rows={3}
                  required
                  value={followUpForm.corrective_plan}
                  onChange={(e) =>
                    setFollowUpForm({ ...followUpForm, corrective_plan: e.target.value })
                  }
                  placeholder="Jelaskan langkah perbaikan yang sudah atau akan dilakukan..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Upload Bukti Perbaikan (Opsional)
                </label>
                <label className="flex items-center gap-2 px-3 py-2 text-xs border border-slate-300 rounded-lg bg-slate-50 hover:bg-slate-100 cursor-pointer">
                  <Upload className="w-4 h-4 text-slate-500" />
                  <span className="text-slate-700 truncate">
                    {followUpForm.file ? followUpForm.file.name : 'Pilih dokumen bukti...'}
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) =>
                      setFollowUpForm({ ...followUpForm, file: e.target.files[0] || null })
                    }
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedFinding(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg disabled:opacity-50"
                >
                  {submitting ? 'Mengirim...' : 'Kirim ke Auditor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
