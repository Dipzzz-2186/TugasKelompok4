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
      subtitle="Daftar jadwal audit, progres pengisian bukti, dan hasil penilaian"
      actions={
        user?.role === 'admin' && (
          <>
            <button
              onClick={() => {
                setErrorMsg('');
                setShowPeriodModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Periode Baru</span>
            </button>
            <button
              onClick={() => {
                setErrorMsg('');
                setShowAssignModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-medium transition-colors"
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
        <div className="mb-6 flex flex-wrap gap-2">
          {periods.map((p) => (
            <div
              key={p.id}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs"
            >
              <span className="font-medium text-slate-800">{p.name}</span>
              <StatusBadge status={p.status} />
            </div>
          ))}
        </div>
      )}

      {/* Assignments Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-5">Unit / Prodi</th>
                <th className="py-3.5 px-5">Periode</th>
                <th className="py-3.5 px-5">Auditor</th>
                <th className="py-3.5 px-5">Progres Evaluasi</th>
                <th className="py-3.5 px-5">Skor</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500 text-xs">
                    Memuat data penugasan...
                  </td>
                </tr>
              ) : assignments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500 text-sm">
                    Belum ada penugasan audit yang tersedia.
                  </td>
                </tr>
              ) : (
                assignments.map((a) => {
                  const pct =
                    a.max_score > 0 ? Math.round((Number(a.total_score) / Number(a.max_score)) * 100) : 0;
                  return (
                    <tr key={a.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-5">
                        <div className="font-mono text-xs text-slate-500">{a.unit_code}</div>
                        <div className="font-medium text-slate-900">{a.unit_name}</div>
                      </td>
                      <td className="py-4 px-5 text-slate-600 text-xs">{a.period_name}</td>
                      <td className="py-4 px-5 text-slate-700">{a.auditor_name}</td>
                      <td className="py-4 px-5">
                        <div className="text-xs text-slate-600 tabular-nums">
                          Isi: {a.self_filled_count}/{a.total_instruments} • Nilai: {a.reviewed_count}/
                          {a.total_instruments}
                        </div>
                      </td>
                      <td className="py-4 px-5 font-mono text-xs font-semibold text-slate-800 tabular-nums">
                        {pct}% ({a.total_score}/{a.max_score})
                      </td>
                      <td className="py-4 px-5">
                        <StatusBadge status={a.status} />
                      </td>
                      <td className="py-4 px-5 text-right">
                        <Link
                          to={`/assignments/${a.id}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-900"
                        >
                          <span>Buka Checklist</span>
                          <ChevronRight className="w-4 h-4" />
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
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-900">Plotting Penugasan Audit</h3>
              <button onClick={() => setShowAssignModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            {errorMsg && (
              <div className="mb-3 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {errorMsg}
              </div>
            )}
            <form onSubmit={handleCreateAssignment} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Periode Audit</label>
                <select
                  required
                  value={assignForm.period_id}
                  onChange={(e) => setAssignForm({ ...assignForm, period_id: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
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
                <label className="block text-xs font-medium text-slate-700 mb-1">Unit / Auditee</label>
                <select
                  required
                  value={assignForm.unit_id}
                  onChange={(e) => setAssignForm({ ...assignForm, unit_id: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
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
                <label className="block text-xs font-medium text-slate-700 mb-1">Auditor Ditugaskan</label>
                <select
                  required
                  value={assignForm.auditor_id}
                  onChange={(e) => setAssignForm({ ...assignForm, auditor_id: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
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
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg"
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
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-900">Buat Periode Audit Baru</h3>
              <button onClick={() => setShowPeriodModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            {errorMsg && (
              <div className="mb-3 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {errorMsg}
              </div>
            )}
            <form onSubmit={handleCreatePeriod} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Nama Periode</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: AMI Semester Genap 2026/2027"
                  value={periodForm.name}
                  onChange={(e) => setPeriodForm({ ...periodForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Tahun</label>
                  <input
                    type="number"
                    required
                    value={periodForm.year}
                    onChange={(e) => setPeriodForm({ ...periodForm, year: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Mulai</label>
                  <input
                    type="date"
                    required
                    value={periodForm.start_date}
                    onChange={(e) => setPeriodForm({ ...periodForm, start_date: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Selesai</label>
                  <input
                    type="date"
                    required
                    value={periodForm.end_date}
                    onChange={(e) => setPeriodForm({ ...periodForm, end_date: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPeriodModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg"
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
