import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ArrowUpRight, CheckCircle2, AlertCircle, ClipboardList, Percent } from 'lucide-react';
import api from '../lib/api';
import { AppLayout } from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';

export function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/summary')
      .then((res) => setSummary(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AppLayout title="Dashboard Mutu" subtitle="Ringkasan ketercapaian standar dan status temuan">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-white border border-slate-200 rounded-xl" />
          ))}
        </div>
      </AppLayout>
    );
  }

  const findings = summary?.findings || {};
  const units = summary?.units || [];

  return (
    <AppLayout
      title="Dashboard Mutu"
      subtitle={`Selamat datang, ${user?.name} — Ringkasan Audit Mutu Internal`}
      actions={
        <Link
          to="/assignments"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-medium transition-colors"
        >
          <span>Buka Penugasan Audit</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      }
    >
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>Ketercapaian Mutu</span>
            <Percent className="w-4 h-4 text-teal-700" />
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {summary?.overall_compliance ?? 0}%
          </div>
          <p className="text-xs text-slate-500 mt-1">Rata-rata skor seluruh unit</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>Penugasan Audit</span>
            <ClipboardList className="w-4 h-4 text-slate-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {summary?.assignments?.total_assignments ?? 0}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {summary?.assignments?.completed_assignments ?? 0} selesai diverifikasi
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>Temuan Aktif (Open)</span>
            <AlertCircle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-bold text-rose-700 tabular-nums">
            {Number(findings.open_count || 0) + Number(findings.submitted_count || 0)}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {findings.mayor_count || 0} Mayor • {findings.minor_count || 0} Minor
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>Temuan Selesai</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-700 tabular-nums">
            {findings.closed_count ?? 0}
          </div>
          <p className="text-xs text-slate-500 mt-1">Dari total {findings.total ?? 0} temuan</p>
        </div>
      </div>

      {/* Chart & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Tingkat Kepatuhan per Unit</h2>
            <p className="text-xs text-slate-500">Persentase skor instrumen yang terpenuhi</p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={units} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="unit_code"
                  tick={{ fontSize: 12, fill: '#475569' }}
                  axisLine={{ stroke: '#e2e8f0' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 12, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip
                  formatter={(value) => [`${value}%`, 'Kepatuhan']}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="compliance_rate" fill="#0f766e" radius={[6, 6, 0, 0]} maxBarSize={52} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-sm font-semibold text-slate-900 mb-1">Ringkasan Unit Kerja</h2>
          <p className="text-xs text-slate-500 mb-4">Status penilaian dan temuan</p>
          <div className="space-y-3">
            {units.map((u) => (
              <div
                key={u.unit_id}
                className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-mono font-semibold text-slate-700">
                    {u.unit_code}
                  </span>
                  <span className="text-xs font-semibold text-teal-800 tabular-nums">
                    {u.compliance_rate}%
                  </span>
                </div>
                <div className="text-sm font-medium text-slate-900 truncate mb-2">{u.unit_name}</div>
                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-teal-700 rounded-full transition-all"
                    style={{ width: `${u.compliance_rate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
