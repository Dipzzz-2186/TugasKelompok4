import { useEffect, useState } from 'react';
import { FileText, CheckCircle2, RotateCcw, Upload, X } from 'lucide-react';
import api from '../lib/api';
import { AppLayout } from '../components/AppLayout';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

export function FindingsPage() {
  const { user } = useAuth();
  const [findings, setFindings] = useState([]);
  const [filter, setFilter] = useState('all');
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

  const counts = {
    all: findings.length,
    open: findings.filter((f) => f.status === 'open').length,
    submitted: findings.filter((f) => f.status === 'submitted').length,
    closed: findings.filter((f) => f.status === 'closed').length,
  };

  const filtered = filter === 'all' ? findings : findings.filter((f) => f.status === filter);

  return (
    <AppLayout
      title="Temuan & Tindak Lanjut (PTK)"
      subtitle="Pelacakan ketidaksesuaian, akar masalah, dan verifikasi perbaikan unit"
    >
      {/* Filter Tabs */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {[
          { key: 'all', label: 'Semua' },
          { key: 'open', label: 'Open' },
          { key: 'submitted', label: 'Menunggu Verifikasi' },
          { key: 'closed', label: 'Closed' },
        ].map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border transition-all ${
                active
                  ? 'bg-[#111815] text-white border-[#111815] shadow-sm'
                  : 'bg-white text-stone-600 border-stone-200 hover:border-stone-300 hover:text-stone-900'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`font-mono text-[11px] px-1.5 py-0.5 rounded ${
                  active ? 'bg-white/15 text-white' : 'bg-stone-100 text-stone-600'
                }`}
              >
                {counts[tab.key]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="p-8 surface-card rounded-2xl text-xs text-stone-500">
            Memuat daftar temuan...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 surface-card rounded-2xl text-center text-sm text-stone-500">
            Tidak ada temuan pada kategori ini.
          </div>
        ) : (
          filtered.map((f) => (
            <div key={f.id} className="surface-card rounded-2xl overflow-hidden">
              <div className="px-6 py-5 border-b border-stone-200/80 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <StatusBadge status={f.category} />
                    <StatusBadge status={f.status} />
                    <span className="text-xs font-mono font-medium text-stone-600 bg-stone-100 px-2 py-0.5 rounded">
                      {f.instrument_code}
                    </span>
                    <span className="text-xs text-stone-500 font-medium">{f.unit_name}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-stone-900 leading-snug">
                    {f.description}
                  </h3>
                  <p className="text-xs text-stone-500 mt-1.5">
                    Auditor: {f.auditor_name}
                    {f.due_date
                      ? ` · Tenggat: ${new Date(f.due_date).toLocaleDateString('id-ID')}`
                      : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isAuditee && f.status !== 'closed' && (
                    <button
                      onClick={() => openFollowUpModal(f)}
                      className="px-3.5 py-2 rounded-lg bg-[#111815] hover:bg-[#1E2B25] text-white text-xs font-medium transition-colors"
                    >
                      {f.status === 'submitted' ? 'Ubah Tindak Lanjut' : 'Isi Tindak Lanjut'}
                    </button>
                  )}

                  {isAuditor && f.status === 'submitted' && (
                    <>
                      <button
                        onClick={() => handleVerify(f.id, 'reject')}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-medium"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Kembalikan</span>
                      </button>
                      <button
                        onClick={() => handleVerify(f.id, 'approve')}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-medium"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Verifikasi & Closed</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Follow-up details */}
              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-stone-200/80 bg-[#FAFAF8] text-xs">
                <div className="p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 mb-1">
                    Akar Masalah
                  </div>
                  <p className="text-stone-800 leading-relaxed">
                    {f.root_cause || '— Belum diisi Auditee'}
                  </p>
                </div>
                <div className="p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 mb-1">
                    Tindakan Perbaikan
                  </div>
                  <p className="text-stone-800 leading-relaxed">
                    {f.corrective_plan || '— Belum diisi Auditee'}
                  </p>
                </div>
                <div className="p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 mb-1">
                    Bukti Perbaikan
                  </div>
                  {f.corrective_evidence_path ? (
                    <a
                      href={f.corrective_evidence_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-emerald-800 hover:underline font-medium"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{f.corrective_evidence_name}</span>
                    </a>
                  ) : (
                    <span className="text-stone-400">Belum ada bukti perbaikan</span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Follow-Up Modal */}
      {selectedFinding && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="surface-card rounded-2xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-stone-900">Tindak Lanjut Temuan (PTK)</h3>
              <button
                onClick={() => setSelectedFinding(null)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFollowUpSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Akar Masalah
                </label>
                <textarea
                  rows={2}
                  required
                  value={followUpForm.root_cause}
                  onChange={(e) => setFollowUpForm({ ...followUpForm, root_cause: e.target.value })}
                  placeholder="Apa penyebab utama terjadinya ketidaksesuaian?"
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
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
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Upload Bukti Perbaikan (Opsional)
                </label>
                <label className="flex items-center gap-2 px-3 py-2 text-xs border border-stone-300 rounded-lg bg-[#FAFAF8] hover:bg-stone-100 cursor-pointer">
                  <Upload className="w-4 h-4 text-stone-500" />
                  <span className="text-stone-700 truncate">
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
                  className="px-4 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg disabled:opacity-50"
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
