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
import { ArrowUpRight, ArrowRight, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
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
      <AppLayout title="Ringkasan Mutu" subtitle="Memuat indikator kepatuhan dan status audit">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
          <div className="lg:col-span-8 h-52 surface-card rounded-2xl" />
          <div className="lg:col-span-4 h-52 bg-[#111815] rounded-2xl" />
        </div>
      </AppLayout>
    );
  }

  const findings = summary?.findings || {};
  const units = summary?.units || [];
  const compliance = summary?.overall_compliance ?? 0;
  const openTotal = Number(findings.open_count || 0) + Number(findings.submitted_count || 0);

  return (
    <AppLayout
      title="Ringkasan Mutu"
      subtitle={`Halo, ${user?.name} — Pantauan real-time Audit Mutu Internal`}
      actions={
        <Link
          to="/assignments"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111815] hover:bg-[#1E2B25] text-white text-xs font-medium transition-colors shadow-sm"
        >
          <span>Buka Penugasan</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      }
    >
      {/* Top Asymmetric Executive Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        {/* Main Compliance Index Card */}
        <div className="lg:col-span-8 surface-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-stone-400">
                Indeks Kepatuhan Institusi
              </span>
              <div className="flex items-baseline gap-3 mt-1.5">
                <span className="font-serif text-5xl text-stone-900 tabular-nums leading-none">
                  {compliance}%
                </span>
                <span className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  Skor Agregat Unit
                </span>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-stone-500">Total Unit Terpantau</div>
              <div className="text-lg font-semibold font-mono text-stone-900 tabular-nums">
                {units.length} Unit
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="my-6">
            <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden border border-stone-200/60">
              <div
                className="h-full bg-emerald-800 rounded-full transition-all duration-500"
                style={{ width: `${compliance}%` }}
              />
            </div>
          </div>

          {/* Inline 3-column metrics separated by hairlines */}
          <div className="grid grid-cols-3 divide-x divide-stone-200 pt-2 border-t border-stone-100">
            <div className="pr-4">
              <div className="text-[11px] text-stone-500">Penugasan Audit</div>
              <div className="text-lg font-semibold text-stone-900 tabular-nums mt-0.5">
                {summary?.assignments?.total_assignments ?? 0}
                <span className="text-xs font-normal text-stone-400 ml-1">
                  ({summary?.assignments?.completed_assignments ?? 0} selesai)
                </span>
              </div>
            </div>
            <div className="px-4">
              <div className="text-[11px] text-stone-500">Temuan Aktif</div>
              <div className="text-lg font-semibold text-rose-700 tabular-nums mt-0.5">
                {openTotal}
                <span className="text-xs font-normal text-stone-400 ml-1">PTK</span>
              </div>
            </div>
            <div className="pl-4">
              <div className="text-[11px] text-stone-500">Temuan Ditutup</div>
              <div className="text-lg font-semibold text-emerald-800 tabular-nums mt-0.5">
                {findings.closed_count ?? 0}
                <span className="text-xs font-normal text-stone-400 ml-1">
                  / {findings.total ?? 0}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Dark Action Queue Card */}
        <div className="lg:col-span-4 bg-[#111815] text-white rounded-2xl p-6 flex flex-col justify-between border border-black/20 shadow-md">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8B9790]">
                Distribusi Temuan (PTK)
              </span>
              <span className="font-mono text-xs text-emerald-400 tabular-nums">
                {findings.total ?? 0} Total
              </span>
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.07]">
                <div className="flex items-center gap-2.5 text-xs text-stone-200">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                  <span>Belum Ditindaklanjuti (Open)</span>
                </div>
                <span className="font-mono text-sm font-semibold text-rose-300 tabular-nums">
                  {findings.open_count ?? 0}
                </span>
              </div>

              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.07]">
                <div className="flex items-center gap-2.5 text-xs text-stone-200">
                  <Clock className="w-3.5 h-3.5 text-sky-400" />
                  <span>Menunggu Verifikasi Auditor</span>
                </div>
                <span className="font-mono text-sm font-semibold text-sky-300 tabular-nums">
                  {findings.submitted_count ?? 0}
                </span>
              </div>

              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.07]">
                <div className="flex items-center gap-2.5 text-xs text-stone-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Terverifikasi Selesai (Closed)</span>
                </div>
                <span className="font-mono text-sm font-semibold text-emerald-300 tabular-nums">
                  {findings.closed_count ?? 0}
                </span>
              </div>
            </div>
          </div>

          <Link
            to="/findings"
            className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-medium text-emerald-300 hover:text-emerald-200 transition-colors"
          >
            <span>Kelola & Verifikasi Temuan</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Bottom Analytical Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Bar Chart */}
        <div className="lg:col-span-5 surface-card rounded-2xl p-6">
          <div className="mb-5">
            <h2 className="text-sm font-semibold text-stone-900">Perbandingan Kepatuhan Unit</h2>
            <p className="text-xs text-stone-500 mt-0.5">Persentase ketercapaian instrumen audit</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={units} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" vertical={false} />
                <XAxis
                  dataKey="unit_code"
                  tick={{ fontSize: 11, fill: '#57534e' }}
                  axisLine={{ stroke: '#e7e5e4' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: '#57534e' }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip
                  cursor={{ fill: '#f5f5f4' }}
                  formatter={(value) => [`${value}%`, 'Kepatuhan']}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e4e4df',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="compliance_rate"
                  fill="#166534"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={44}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Unit Performance Ledger Table */}
        <div className="lg:col-span-7 surface-card rounded-2xl overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-stone-200/80 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-stone-900">Rekapitulasi Unit Kerja</h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Rincian butir sesuai, temuan, dan capaian skor per unit
              </p>
            </div>
            <Link
              to="/assignments"
              className="text-xs font-medium text-emerald-800 hover:underline"
            >
              Lihat Semua
            </Link>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200/80 bg-[#FAFAF8] text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  <th className="py-3 px-5">Unit / Prodi</th>
                  <th className="py-3 px-4 text-right">Sesuai</th>
                  <th className="py-3 px-4 text-right">Temuan</th>
                  <th className="py-3 px-5">Kepatuhan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-sm">
                {units.map((u) => (
                  <tr key={u.unit_id} className="hover:bg-[#FAFAF8] transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-mono text-[11px] text-stone-500">{u.unit_code}</div>
                      <div className="font-medium text-stone-900 text-xs sm:text-sm">
                        {u.unit_name}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs text-stone-700 tabular-nums">
                      {u.sesuai_count}/{u.total_items}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs text-stone-700 tabular-nums">
                      {u.temuan_count}
                    </td>
                    <td className="py-3.5 px-5 w-44">
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1 h-1.5 bg-stone-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-700 rounded-full"
                            style={{ width: `${u.compliance_rate}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs font-semibold text-stone-900 tabular-nums w-9 text-right">
                          {u.compliance_rate}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
