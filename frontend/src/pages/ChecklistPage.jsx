import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Upload, FileText, Check, Send } from 'lucide-react';
import api from '../lib/api';
import { AppLayout } from '../components/AppLayout';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

export function ChecklistPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [assignment, setAssignment] = useState(null);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [toast, setToast] = useState('');

  // Local editable drafts keyed by response.id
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
          score: r.score ?? r.weight,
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
      showToast('Status audit diperbarui.');
      loadChecklist();
    } catch (err) {
      alert('Gagal mengubah status audit.');
    }
  };

  const isAuditee = user?.role === 'auditee' || user?.role === 'admin';
  const isAuditor = user?.role === 'auditor' || user?.role === 'admin';

  if (loading) {
    return (
      <AppLayout title="Checklist Instrumen Audit">
        <div className="p-8 bg-white border border-slate-200 rounded-xl text-sm text-slate-500">
          Memuat instrumen audit...
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title={`${assignment?.unit_code} — ${assignment?.unit_name}`}
      subtitle={`${assignment?.period_name} • Auditor: ${assignment?.auditor_name}`}
      actions={
        <div className="flex items-center gap-2">
          <Link
            to="/assignments"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali</span>
          </Link>
          {isAuditee && assignment?.status !== 'completed' && (
            <button
              onClick={() => handleUpdateAssignmentStatus('submitted')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Kirim ke Auditor</span>
            </button>
          )}
          {isAuditor && (
            <button
              onClick={() => handleUpdateAssignmentStatus('completed')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-medium"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Selesaikan Audit</span>
            </button>
          )}
        </div>
      }
    >
      {toast && (
        <div className="mb-4 px-4 py-2.5 rounded-lg bg-teal-50 border border-teal-200 text-xs font-medium text-teal-800">
          {toast}
        </div>
      )}

      <div className="space-y-4">
        {responses.map((item) => {
          const sDraft = selfDrafts[item.id] || {};
          const rDraft = reviewDrafts[item.id] || {};
          const needsFinding = ['observasi', 'minor', 'mayor'].includes(rDraft.auditor_status);

          return (
            <div key={item.id} className="bg-white border border-slate-200 rounded-xl p-6">
              {/* Instrument Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded">
                      {item.instrument_code}
                    </span>
                    <span className="text-xs text-slate-500">
                      {item.standard_code} • {item.standard_name}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-900 mt-1.5">{item.question}</p>
                  {item.required_evidence && (
                    <p className="text-xs text-slate-500 mt-1">
                      Bukti yang diminta: <span className="text-slate-700">{item.required_evidence}</span>
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    Skor: {item.score}/{item.weight}
                  </span>
                  <StatusBadge status={item.auditor_status} />
                </div>
              </div>

              {/* Two-column interaction: Auditee & Auditor */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
                {/* Auditee Section */}
                <div className="p-4 rounded-lg bg-slate-50/70 border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      1. Evaluasi Diri Auditee
                    </span>
                    {item.self_status && <StatusBadge status={item.self_status} />}
                  </div>

                  {isAuditee ? (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Klaim Kepatuhan
                          </label>
                          <select
                            value={sDraft.self_status || 'memenuhi'}
                            onChange={(e) =>
                              setSelfDrafts({
                                ...selfDrafts,
                                [item.id]: { ...sDraft, self_status: e.target.value },
                              })
                            }
                            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                          >
                            <option value="memenuhi">Memenuhi</option>
                            <option value="belum_memenuhi">Belum Memenuhi</option>
                            <option value="tidak_berlaku">Tidak Berlaku (N/A)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Upload Bukti (PDF/Img/Doc)
                          </label>
                          <label className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white hover:bg-slate-50 cursor-pointer truncate">
                            <Upload className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            <span className="truncate text-slate-700">
                              {sDraft.file ? sDraft.file.name : item.evidence_name || 'Pilih File...'}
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
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Catatan / Penjelasan Unit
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
                          placeholder="Jelaskan kondisi dan bukti yang dilampirkan..."
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        {item.evidence_path ? (
                          <a
                            href={item.evidence_path}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-teal-700 hover:underline"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span className="truncate max-w-[180px]">{item.evidence_name}</span>
                          </a>
                        ) : (
                          <span className="text-[11px] text-slate-400">Belum ada file bukti</span>
                        )}

                        <button
                          onClick={() => handleSaveSelf(item.id)}
                          disabled={savingId === item.id}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium disabled:opacity-50"
                        >
                          {savingId === item.id ? 'Menyimpan...' : 'Simpan Evaluasi'}
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-2 text-xs text-slate-700">
                      <p>{item.self_note || 'Auditee belum mengisi catatan evaluasi diri.'}</p>
                      {item.evidence_path ? (
                        <a
                          href={item.evidence_path}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-teal-700 hover:border-teal-600 font-medium"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Lihat Bukti: {item.evidence_name}</span>
                        </a>
                      ) : (
                        <div className="text-slate-400">Tidak ada dokumen bukti yang diunggah.</div>
                      )}
                    </div>
                  )}
                </div>

                {/* Auditor Section */}
                <div className="p-4 rounded-lg bg-white border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      2. Pemeriksaan Auditor
                    </span>
                    <StatusBadge status={item.auditor_status} />
                  </div>

                  {isAuditor ? (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Keputusan Auditor
                          </label>
                          <select
                            value={rDraft.auditor_status || 'sesuai'}
                            onChange={(e) => {
                              const nextStatus = e.target.value;
                              const suggestedScore =
                                nextStatus === 'sesuai'
                                  ? item.weight
                                  : nextStatus === 'observasi'
                                    ? Math.round(item.weight * 0.8)
                                    : nextStatus === 'minor'
                                      ? Math.round(item.weight * 0.5)
                                      : 0;
                              setReviewDrafts({
                                ...reviewDrafts,
                                [item.id]: {
                                  ...rDraft,
                                  auditor_status: nextStatus,
                                  score: suggestedScore,
                                },
                              });
                            }}
                            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                          >
                            <option value="sesuai">Sesuai (Memenuhi)</option>
                            <option value="observasi">Observasi (Saran)</option>
                            <option value="minor">Temuan Minor</option>
                            <option value="mayor">Temuan Mayor</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Skor (Maks {item.weight})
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
                            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Catatan Pemeriksaan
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
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                        />
                      </div>

                      {needsFinding && (
                        <div className="p-3 rounded-lg bg-amber-50/60 border border-amber-200 space-y-2">
                          <div className="text-[11px] font-semibold text-amber-800">
                            Terbitkan Temuan (PTK) Otomatis
                          </div>
                          <input
                            type="text"
                            placeholder="Deskripsi ketidaksesuaian (PTK)..."
                            value={rDraft.finding_description || ''}
                            onChange={(e) =>
                              setReviewDrafts({
                                ...reviewDrafts,
                                [item.id]: { ...rDraft, finding_description: e.target.value },
                              })
                            }
                            className="w-full px-2.5 py-1.5 text-xs border border-amber-300 rounded-lg bg-white"
                          />
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-slate-600">Batas Perbaikan:</span>
                            <input
                              type="date"
                              value={rDraft.due_date || ''}
                              onChange={(e) =>
                                setReviewDrafts({
                                  ...reviewDrafts,
                                  [item.id]: { ...rDraft, due_date: e.target.value },
                                })
                              }
                              className="px-2 py-1 text-xs border border-amber-300 rounded-lg bg-white"
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex justify-end pt-1">
                        <button
                          onClick={() => handleSaveReview(item.id)}
                          disabled={savingId === item.id}
                          className="px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-medium disabled:opacity-50"
                        >
                          {savingId === item.id ? 'Menyimpan...' : 'Simpan Penilaian'}
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-slate-700 space-y-1.5">
                      <p>{item.auditor_note || 'Belum diperiksa oleh auditor.'}</p>
                      {item.finding_id && (
                        <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800">
                          <span className="font-semibold">Temuan ({item.finding_category}):</span>{' '}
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
