import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Upload, FileText, Check, Send } from 'lucide-react';
import api from '../lib/api';
import { AppLayout } from '../components/AppLayout';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

const SELF_OPTIONS = [
  { value: 'memenuhi', label: 'Memenuhi' },
  { value: 'belum_memenuhi', label: 'Belum' },
  { value: 'tidak_berlaku', label: 'N/A' },
];

const AUDITOR_OPTIONS = [
  { value: 'sesuai', label: 'Sesuai', factor: 1 },
  { value: 'observasi', label: 'Observasi', factor: 0.8 },
  { value: 'minor', label: 'Minor', factor: 0.5 },
  { value: 'mayor', label: 'Mayor', factor: 0 },
];

export function ChecklistPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [assignment, setAssignment] = useState(null);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [toast, setToast] = useState('');

  const [selfDrafts, setSelfDrafts] = useState({});
  const [reviewDrafts, setReviewDrafts] = useState({});

  const loadChecklist = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/assignments/${id}/checklist`);
      setAssignment(res.data.assignment);
      setResponses(res.data.responses);

      const sDraft = {};
      const rDraft = {};
      res.data.responses.forEach((r) => {
        sDraft[r.id] = {
          self_status: r.self_status || 'memenuhi',
          self_note: r.self_note || '',
          file: null,
        };
        rDraft[r.id] = {
          auditor_status: r.auditor_status === 'pending' ? 'sesuai' : r.auditor_status,
          auditor_note: r.auditor_note || '',
          score: r.auditor_status === 'pending' ? r.weight : (r.score ?? r.weight),
          finding_description: r.finding_description || '',
          due_date: '',
        };
      });
      setSelfDrafts(sDraft);
      setReviewDrafts(rDraft);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChecklist();
  }, [id]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleSaveSelf = async (responseId) => {
    const draft = selfDrafts[responseId];
    setSavingId(responseId);
    try {
      const formData = new FormData();
      formData.append('self_status', draft.self_status);
      formData.append('self_note', draft.self_note);
      if (draft.file) {
        formData.append('evidence', draft.file);
      }
      await api.put(`/audit/responses/${responseId}/self`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast('Evaluasi diri & bukti berhasil disimpan.');
      loadChecklist();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan evaluasi diri.');
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveReview = async (responseId) => {
    const draft = reviewDrafts[responseId];
    setSavingId(responseId);
    try {
      await api.put(`/audit/responses/${responseId}/review`, {
        auditor_status: draft.auditor_status,
        auditor_note: draft.auditor_note,
        score: Number(draft.score),
        finding_description: draft.finding_description,
        due_date: draft.due_date || null,
      });
      showToast('Penilaian auditor berhasil disimpan.');
      loadChecklist();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan penilaian.');
    } finally {
      setSavingId(null);
    }
  };

  const handleUpdateAssignmentStatus = async (newStatus) => {
    try {
      await api.patch(`/assignments/${id}/status`, { status: newStatus });
      showToast('Status penugasan diperbarui.');
      loadChecklist();
    } catch {
      alert('Gagal mengubah status audit.');
    }
  };

  const isAuditee = user?.role === 'auditee' || user?.role === 'admin';
  const isAuditor = user?.role === 'auditor' || user?.role === 'admin';

  const totalScore = responses.reduce((acc, r) => acc + Number(r.score || 0), 0);
  const maxScore = responses.reduce((acc, r) => acc + Number(r.weight || 0), 0);
  const reviewedCount = responses.filter((r) => r.auditor_status !== 'pending').length;

  if (loading) {
    return (
      <AppLayout title="Checklist Instrumen Audit">
        <div className="p-8 surface-card rounded-2xl text-xs text-stone-500">
          Memuat instrumen audit...
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title={`${assignment?.unit_code} — ${assignment?.unit_name}`}
      subtitle={`${assignment?.period_name} · Auditor: ${assignment?.auditor_name}`}
      actions={
        <div className="flex items-center gap-2">
          <Link
            to="/assignments"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-medium text-stone-700"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali</span>
          </Link>
          {isAuditee && assignment?.status !== 'completed' && (
            <button
              onClick={() => handleUpdateAssignmentStatus('submitted')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Ajukan ke Auditor</span>
            </button>
          )}
          {isAuditor && (
            <button
              onClick={() => handleUpdateAssignmentStatus('completed')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-medium"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Selesaikan Audit</span>
            </button>
          )}
        </div>
      }
    >
      {/* Top Progress & Score Bar */}
      <div className="surface-card rounded-2xl p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-stone-400 font-semibold">
              Status Audit
            </div>
            <div className="mt-1">
              <StatusBadge status={assignment?.status} />
            </div>
          </div>
          <div className="h-8 w-px bg-stone-200" />
          <div>
            <div className="text-[11px] uppercase tracking-wider text-stone-400 font-semibold">
              Butir Dinilai
            </div>
            <div className="text-sm font-mono font-semibold text-stone-900 tabular-nums mt-0.5">
              {reviewedCount} / {responses.length} Instrumen
            </div>
          </div>
          <div className="h-8 w-px bg-stone-200" />
          <div>
            <div className="text-[11px] uppercase tracking-wider text-stone-400 font-semibold">
              Akumulasi Skor
            </div>
            <div className="text-sm font-mono font-semibold text-emerald-800 tabular-nums mt-0.5">
              {totalScore} / {maxScore} (
              {maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0}%)
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <div className="mb-4 px-4 py-2.5 rounded-xl bg-emerald-900 text-white text-xs font-medium shadow-sm">
          {toast}
        </div>
      )}

      <div className="space-y-5">
        {responses.map((item) => {
          const sDraft = selfDrafts[item.id] || {};
          const rDraft = reviewDrafts[item.id] || {};
          const needsFinding = ['observasi', 'minor', 'mayor'].includes(rDraft.auditor_status);

          return (
            <div key={item.id} className="surface-card rounded-2xl overflow-hidden">
              {/* Instrument Header */}
              <div className="px-6 py-4 bg-[#FAFAF8] border-b border-stone-200/80 flex flex-wrap items-start justify-between gap-3">
                <div className="max-w-3xl">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="font-mono text-[11px] font-semibold text-emerald-900 bg-emerald-100/70 border border-emerald-200 px-2 py-0.5 rounded">
                      {item.instrument_code}
                    </span>
                    <span className="text-xs text-stone-500">
                      {item.standard_code} · {item.standard_name}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-stone-900 leading-snug">
                    {item.question}
                  </p>
                  {item.required_evidence && (
                    <p className="text-xs text-stone-500 mt-1.5">
                      Bukti diminta: <span className="text-stone-700">{item.required_evidence}</span>
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-xs font-mono font-medium text-stone-600 bg-white border border-stone-200 px-2.5 py-1 rounded-lg tabular-nums">
                    {item.score}/{item.weight} pts
                  </span>
                  <StatusBadge status={item.auditor_status} />
                </div>
              </div>

              {/* Split Panels */}
              <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-stone-200/80">
                {/* Auditee Panel */}
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                      01 · Evaluasi Diri Auditee
                    </span>
                    {item.self_status && <StatusBadge status={item.self_status} />}
                  </div>

                  {isAuditee ? (
                    <>
                      {/* Tactile Segmented Pill Selector */}
                      <div>
                        <label className="block text-[11px] font-medium text-stone-600 mb-1.5">
                          Status Pemenuhan
                        </label>
                        <div className="inline-flex p-1 rounded-lg bg-stone-100 border border-stone-200/80 gap-1">
                          {SELF_OPTIONS.map((opt) => {
                            const active = sDraft.self_status === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() =>
                                  setSelfDrafts({
                                    ...selfDrafts,
                                    [item.id]: { ...sDraft, self_status: opt.value },
                                  })
                                }
                                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                                  active
                                    ? 'bg-white text-stone-900 shadow-sm border border-stone-200/60'
                                    : 'text-stone-600 hover:text-stone-900'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-stone-600 mb-1.5">
                          Catatan Penjelasan Unit
                        </label>
                        <textarea
                          rows={2}
                          value={sDraft.self_note || ''}
                          onChange={(e) =>
                            setSelfDrafts({
                              ...selfDrafts,
                              [item.id]: { ...sDraft, self_note: e.target.value },
                            })
                          }
                          placeholder="Jelaskan kondisi aktual dan dokumen yang dilampirkan..."
                          className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg bg-[#FAFAF8] focus:bg-white focus:outline-none focus:border-emerald-800"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex items-center gap-2">
                          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-stone-300 rounded-lg bg-white hover:bg-stone-50 cursor-pointer text-stone-700">
                            <Upload className="w-3.5 h-3.5 text-stone-500" />
                            <span className="truncate max-w-[160px]">
                              {sDraft.file ? sDraft.file.name : 'Unggah Bukti'}
                            </span>
                            <input
                              type="file"
                              className="hidden"
                              onChange={(e) =>
                                setSelfDrafts({
                                  ...selfDrafts,
                                  [item.id]: { ...sDraft, file: e.target.files[0] || null },
                                })
                              }
                            />
                          </label>
                          {item.evidence_path && (
                            <a
                              href={item.evidence_path}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-emerald-800 hover:underline font-medium"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span className="truncate max-w-[130px]">{item.evidence_name}</span>
                            </a>
                          )}
                        </div>

                        <button
                          onClick={() => handleSaveSelf(item.id)}
                          disabled={savingId === item.id}
                          className="px-3.5 py-1.5 rounded-lg bg-[#111815] hover:bg-[#1E2B25] text-white text-xs font-medium disabled:opacity-50"
                        >
                          {savingId === item.id ? 'Menyimpan...' : 'Simpan Evaluasi'}
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-3 text-xs text-stone-700">
                      <p className="leading-relaxed">
                        {item.self_note || 'Auditee belum mengisi catatan evaluasi diri.'}
                      </p>
                      {item.evidence_path ? (
                        <a
                          href={item.evidence_path}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg surface-inset text-emerald-900 hover:border-emerald-800 font-medium transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Unduh / Lihat Bukti: {item.evidence_name}</span>
                        </a>
                      ) : (
                        <div className="text-stone-400">Belum ada dokumen bukti yang diunggah.</div>
                      )}
                    </div>
                  )}
                </div>

                {/* Auditor Panel */}
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                      02 · Verifikasi Auditor
                    </span>
                    <StatusBadge status={item.auditor_status} />
                  </div>

                  {isAuditor ? (
                    <>
                      <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                          <label className="block text-[11px] font-medium text-stone-600 mb-1.5">
                            Hasil Pemeriksaan
                          </label>
                          <div className="inline-flex p-1 rounded-lg bg-stone-100 border border-stone-200/80 gap-1">
                            {AUDITOR_OPTIONS.map((opt) => {
                              const active = rDraft.auditor_status === opt.value;
                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() =>
                                    setReviewDrafts({
                                      ...reviewDrafts,
                                      [item.id]: {
                                        ...rDraft,
                                        auditor_status: opt.value,
                                        score: Math.round(item.weight * opt.factor),
                                      },
                                    })
                                  }
                                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-all ${
                                    active
                                      ? 'bg-white text-stone-900 shadow-sm border border-stone-200/60'
                                      : 'text-stone-600 hover:text-stone-900'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="w-24">
                          <label className="block text-[11px] font-medium text-stone-600 mb-1.5">
                            Skor (/{item.weight})
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={item.weight}
                            value={rDraft.score ?? 0}
                            onChange={(e) =>
                              setReviewDrafts({
                                ...reviewDrafts,
                                [item.id]: { ...rDraft, score: e.target.value },
                              })
                            }
                            className="w-full px-2.5 py-1.5 text-xs border border-stone-300 rounded-lg font-mono text-right bg-[#FAFAF8]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-stone-600 mb-1.5">
                          Catatan Pemeriksaan Auditor
                        </label>
                        <textarea
                          rows={2}
                          value={rDraft.auditor_note || ''}
                          onChange={(e) =>
                            setReviewDrafts({
                              ...reviewDrafts,
                              [item.id]: { ...rDraft, auditor_note: e.target.value },
                            })
                          }
                          placeholder="Catatan hasil verifikasi bukti..."
                          className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg bg-[#FAFAF8] focus:bg-white focus:outline-none focus:border-emerald-800"
                        />
                      </div>

                      {needsFinding && (
                        <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/90 space-y-2.5">
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-900">
                            Terbitkan Temuan PTK
                          </div>
                          <input
                            type="text"
                            placeholder="Uraian ketidaksesuaian yang ditemukan..."
                            value={rDraft.finding_description || ''}
                            onChange={(e) =>
                              setReviewDrafts({
                                ...reviewDrafts,
                                [item.id]: { ...rDraft, finding_description: e.target.value },
                              })
                            }
                            className="w-full px-3 py-1.5 text-xs border border-amber-300 rounded-lg bg-white"
                          />
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-stone-600">Batas Perbaikan:</span>
                            <input
                              type="date"
                              value={rDraft.due_date || ''}
                              onChange={(e) =>
                                setReviewDrafts({
                                  ...reviewDrafts,
                                  [item.id]: { ...rDraft, due_date: e.target.value },
                                })
                              }
                              className="px-2.5 py-1 text-xs border border-amber-300 rounded-lg bg-white"
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex justify-end pt-1">
                        <button
                          onClick={() => handleSaveReview(item.id)}
                          disabled={savingId === item.id}
                          className="px-3.5 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-medium disabled:opacity-50"
                        >
                          {savingId === item.id ? 'Menyimpan...' : 'Simpan Penilaian'}
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-stone-700 space-y-2.5">
                      <p className="leading-relaxed">
                        {item.auditor_note || 'Belum diperiksa oleh auditor.'}
                      </p>
                      {item.finding_id && (
                        <div className="p-3 rounded-xl bg-rose-50/80 border border-rose-200 text-rose-900">
                          <span className="font-semibold uppercase text-[11px]">
                            Temuan {item.finding_category}:
                          </span>{' '}
                          {item.finding_description}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AppLayout>
  );
}
