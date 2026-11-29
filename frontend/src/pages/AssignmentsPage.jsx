import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ChevronRight, Calendar, X } from 'lucide-react';
import api from '../lib/api';
import { AppLayout } from '../components/AppLayout';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

export function AssignmentsPage() {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [units, setUnits] = useState([]);
  const [auditors, setAuditors] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showPeriodModal, setShowPeriodModal] = useState(false);
  const [assignForm, setAssignForm] = useState({ period_id: '', unit_id: '', auditor_id: '' });
  const [periodForm, setPeriodForm] = useState({
    name: '',
    year: new Date().getFullYear(),
    start_date: '',
    end_date: '',
  });
  const [errorMsg, setErrorMsg] = useState('');

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [assignRes, periodRes] = await Promise.all([
        api.get('/assignments'),
        api.get('/master/periods'),
      ]);
      setAssignments(assignRes.data);
      setPeriods(periodRes.data);

      if (user?.role === 'admin') {
        const [unitRes, audRes] = await Promise.all([
          api.get('/master/units'),
          api.get('/master/auditors'),
        ]);
        setUnits(unitRes.data);
        setAuditors(audRes.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await api.post('/assignments', assignForm);
      setShowAssignModal(false);
      setAssignForm({ period_id: '', unit_id: '', auditor_id: '' });
      fetchAll();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Gagal membuat penugasan.');
    }
  };

  const handleCreatePeriod = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await api.post('/master/periods', { ...periodForm, status: 'active' });
      setShowPeriodModal(false);
      setPeriodForm({ name: '', year: new Date().getFullYear(), start_date: '', end_date: '' });
      fetchAll();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Gagal membuat periode.');
    }
  };

  return (
    <AppLayout
      title={user?.role === 'auditee' ? 'Audit Unit Saya' : 'Penugasan & Pelaksanaan Audit'}
      subtitle="Jadwal periode audit, progres pengisian bukti, dan hasil verifikasi auditor"
      actions={
        user?.role === 'admin' && (
          <>
            <button
              onClick={() => {
                setErrorMsg('');
                setShowPeriodModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 text-xs font-medium transition-colors"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Periode Baru</span>
            </button>
            <button
              onClick={() => {
                setErrorMsg('');
                setShowAssignModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111815] hover:bg-[#1E2B25] text-white text-xs font-medium transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Plotting Audit</span>
            </button>
          </>
        )
      }
    >
      {/* Active Periods Strip */}
      {periods.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 mr-1">
            Periode:
          </span>
          {periods.map((p) => (
            <div
              key={p.id}
              className="surface-card inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full text-xs"
            >
              <span className="font-medium text-stone-800">{p.name}</span>
              <StatusBadge status={p.status} />
            </div>
          ))}
        </div>
      )}

      {/* Assignments Table */}
      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200/80 bg-[#FAFAF8] text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                <th className="py-3.5 px-6">Unit / Program Studi</th>
                <th className="py-3.5 px-5">Periode</th>
                <th className="py-3.5 px-5">Auditor</th>
                <th className="py-3.5 px-5">Progres Instrumen</th>
                <th className="py-3.5 px-5">Capaian Skor</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-stone-500 text-xs">
                    Memuat data penugasan...
                  </td>
                </tr>
              ) : assignments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-stone-500 text-sm">
                    Belum ada penugasan audit yang tersedia.
                  </td>
                </tr>
              ) : (
                assignments.map((a) => {
                  const pct =
                    a.max_score > 0
                      ? Math.round((Number(a.total_score) / Number(a.max_score)) * 100)
                      : 0;
                  const reviewPct =
                    a.total_instruments > 0
                      ? Math.round((Number(a.reviewed_count) / Number(a.total_instruments)) * 100)
                      : 0;
                  return (
                    <tr key={a.id} className="hover:bg-[#FAFAF8] transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-mono text-[11px] font-semibold text-emerald-800">
                          {a.unit_code}
                        </div>
                        <div className="font-medium text-stone-900">{a.unit_name}</div>
                      </td>
                      <td className="py-4 px-5 text-stone-600 text-xs">{a.period_name}</td>
                      <td className="py-4 px-5 text-stone-800 text-xs font-medium">
                        {a.auditor_name}
                      </td>
                      <td className="py-4 px-5 w-48">
                        <div className="flex items-center justify-between text-[11px] text-stone-500 tabular-nums mb-1">
                          <span>
                            Isi {a.self_filled_count}/{a.total_instruments}
                          </span>
                          <span>
                            Nilai {a.reviewed_count}/{a.total_instruments}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-700 rounded-full"
                            style={{ width: `${reviewPct}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-4 px-5 font-mono text-xs font-semibold text-stone-900 tabular-nums">
                        {pct}%{' '}
                        <span className="font-normal text-stone-400">
                          ({a.total_score}/{a.max_score})
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        <StatusBadge status={a.status} />
                      </td>
                      <td className="py-4 px-6 text-right">
                        <Link
                          to={`/assignments/${a.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-200 bg-white hover:border-emerald-800 hover:text-emerald-900 text-xs font-medium text-stone-700 transition-colors"
                        >
                          <span>Checklist</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Plotting Audit */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="surface-card rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-stone-900">Plotting Penugasan Audit</h3>
              <button
                onClick={() => setShowAssignModal(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {errorMsg && (
              <div className="mb-3 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                {errorMsg}
              </div>
            )}
            <form onSubmit={handleCreateAssignment} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Periode Audit
                </label>
                <select
                  required
                  value={assignForm.period_id}
                  onChange={(e) => setAssignForm({ ...assignForm, period_id: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                >
                  <option value="">-- Pilih Periode --</option>
                  {periods.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Unit / Auditee
                </label>
                <select
                  required
                  value={assignForm.unit_id}
                  onChange={(e) => setAssignForm({ ...assignForm, unit_id: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                >
                  <option value="">-- Pilih Unit --</option>
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.code} — {u.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Auditor Ditugaskan
                </label>
                <select
                  required
                  value={assignForm.auditor_id}
                  onChange={(e) => setAssignForm({ ...assignForm, auditor_id: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                >
                  <option value="">-- Pilih Auditor --</option>
                  {auditors.map((aud) => (
                    <option key={aud.id} value={aud.id}>
                      {aud.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#111815] hover:bg-[#1E2B25] rounded-lg"
                >
                  Simpan Penugasan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Periode Baru */}
      {showPeriodModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="surface-card rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-stone-900">Buat Periode Audit Baru</h3>
              <button
                onClick={() => setShowPeriodModal(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {errorMsg && (
              <div className="mb-3 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                {errorMsg}
              </div>
            )}
            <form onSubmit={handleCreatePeriod} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Nama Periode
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: AMI Semester Genap 2026/2027"
                  value={periodForm.name}
                  onChange={(e) => setPeriodForm({ ...periodForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Tahun</label>
                  <input
                    type="number"
                    required
                    value={periodForm.year}
                    onChange={(e) => setPeriodForm({ ...periodForm, year: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Mulai</label>
                  <input
                    type="date"
                    required
                    value={periodForm.start_date}
                    onChange={(e) => setPeriodForm({ ...periodForm, start_date: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Selesai</label>
                  <input
                    type="date"
                    required
                    value={periodForm.end_date}
                    onChange={(e) => setPeriodForm({ ...periodForm, end_date: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPeriodModal(false)}
                  className="px-4 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#111815] hover:bg-[#1E2B25] rounded-lg"
                >
                  Buat Periode
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
