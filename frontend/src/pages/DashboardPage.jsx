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
import { ArrowUpRight, ArrowRight, AlertTriangle, ShoppingCart, ArrowLeftRight, Wrench } from 'lucide-react';
import api from '../lib/api';
import { formatIDR, formatDate } from '../lib/format';
import { AppLayout } from '../components/AppLayout';
import { StatusBadge } from '../components/StatusBadge';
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
      <AppLayout title="Ringkasan Aset" subtitle="Memuat valuasi inventaris dan antrean operasional">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
          <div className="lg:col-span-8 h-52 surface-card rounded-2xl" />
          <div className="lg:col-span-4 h-52 bg-[#111815] rounded-2xl" />
        </div>
      </AppLayout>
    );
  }

  const assets = summary?.assets || {};
  const proc = summary?.procurements || {};
  const loans = summary?.loans || {};
  const maint = summary?.maintenance || {};
  const categories = summary?.categories || [];
  const lowStock = summary?.low_stock_items || [];
  const movements = summary?.recent_movements || [];

  return (
    <AppLayout
      title="Ringkasan Aset & Inventaris"
      subtitle={`Halo, ${user?.name} — Pantauan valuasi, stok kritis, dan mutasi barang`}
      actions={
        <Link
          to="/items"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111815] hover:bg-[#1E2B25] text-white text-xs font-medium transition-colors shadow-sm"
        >
          <span>Lihat Katalog Barang</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      }
    >
      {/* Top Asymmetric Executive Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <div className="lg:col-span-8 surface-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-stone-400">
                Total Valuasi Aset & Persediaan
              </span>
              <div className="flex items-baseline gap-3 mt-1.5">
                <span className="font-serif text-4xl sm:text-5xl text-stone-900 tabular-nums leading-none">
                  {formatIDR(assets.total_asset_value)}
                </span>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-stone-500">Total Jenis / SKU</div>
              <div className="text-lg font-semibold font-mono text-stone-900 tabular-nums">
                {assets.total_sku ?? 0} SKU ({assets.total_units ?? 0} Unit)
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-stone-200 pt-5 mt-6 border-t border-stone-100">
            <div className="pr-4">
              <div className="text-[11px] text-stone-500">Kondisi Baik</div>
              <div className="text-lg font-semibold text-emerald-800 tabular-nums mt-0.5">
                {assets.good_condition_count ?? 0}
                <span className="text-xs font-normal text-stone-400 ml-1">SKU</span>
              </div>
            </div>
            <div className="px-4">
              <div className="text-[11px] text-stone-500">Stok Menipis</div>
              <div className="text-lg font-semibold text-amber-700 tabular-nums mt-0.5">
                {assets.low_stock_count ?? 0}
                <span className="text-xs font-normal text-stone-400 ml-1">Item</span>
              </div>
            </div>
            <div className="pl-4">
              <div className="text-[11px] text-stone-500">Perlu Perbaikan</div>
              <div className="text-lg font-semibold text-rose-700 tabular-nums mt-0.5">
                {assets.damaged_count ?? 0}
                <span className="text-xs font-normal text-stone-400 ml-1">SKU</span>
              </div>
            </div>
          </div>
        </div>

        {/* Dark Operational Queue */}
        <div className="lg:col-span-4 bg-[#111815] text-white rounded-2xl p-6 flex flex-col justify-between border border-black/20 shadow-md">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8B9790]">
                Antrean Operasional
              </span>
              <span className="font-mono text-xs text-emerald-400">Live</span>
            </div>

            <div className="mt-4 space-y-2.5">
              <Link
                to="/procurements"
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.07] transition-colors"
              >
                <div className="flex items-center gap-2.5 text-xs text-stone-200">
                  <ShoppingCart className="w-3.5 h-3.5 text-amber-400" />
                  <span>Pengadaan Menunggu Approval</span>
                </div>
                <span className="font-mono text-sm font-semibold text-amber-300 tabular-nums">
                  {proc.pending_procurements ?? 0}
                </span>
              </Link>

              <Link
                to="/loans"
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.07] transition-colors"
              >
                <div className="flex items-center gap-2.5 text-xs text-stone-200">
                  <ArrowLeftRight className="w-3.5 h-3.5 text-sky-400" />
                  <span>Aset Sedang Dipinjam</span>
                </div>
                <span className="font-mono text-sm font-semibold text-sky-300 tabular-nums">
                  {loans.active_loans ?? 0}
                </span>
              </Link>

              <Link
                to="/maintenance"
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.07] transition-colors"
              >
                <div className="flex items-center gap-2.5 text-xs text-stone-200">
                  <Wrench className="w-3.5 h-3.5 text-rose-400" />
                  <span>Tiket Kerusakan Aktif</span>
                </div>
                <span className="font-mono text-sm font-semibold text-rose-300 tabular-nums">
                  {maint.open_maintenance ?? 0}
                </span>
              </Link>
            </div>
          </div>

          <Link
            to="/procurements"
            className="mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between text-xs font-medium text-emerald-300 hover:text-emerald-200 transition-colors"
          >
            <span>Ajukan / Proses Pengadaan</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Middle Row: Category Value Chart + Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <div className="lg:col-span-6 surface-card rounded-2xl p-6">
          <div className="mb-5">
            <h2 className="text-sm font-semibold text-stone-900">Nilai Aset per Kategori (Juta Rp)</h2>
            <p className="text-xs text-stone-500 mt-0.5">Distribusi nilai inventaris aktif</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categories} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" vertical={false} />
                <XAxis
                  dataKey="category_code"
                  tick={{ fontSize: 11, fill: '#57534e' }}
                  axisLine={{ stroke: '#e7e5e4' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#57534e' }}
                  axisLine={false}
                  tickLine={false}
                  unit="jt"
                />
                <Tooltip
                  cursor={{ fill: '#f5f5f4' }}
                  formatter={(value) => [`Rp ${value} Juta`, 'Nilai Aset']}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e4e4df',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="total_value_millions"
                  fill="#166534"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Low Stock Alert Panel */}
        <div className="lg:col-span-6 surface-card rounded-2xl overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-stone-200/80 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-stone-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Peringatan Stok Minimum</span>
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Barang dengan jumlah stok di bawah atau sama dengan batas aman
              </p>
            </div>
            <Link to="/items" className="text-xs font-medium text-emerald-800 hover:underline">
              Kelola Stok
            </Link>
          </div>

          <div className="divide-y divide-stone-100 flex-1">
            {lowStock.length === 0 ? (
              <div className="p-8 text-center text-xs text-stone-500">
                Seluruh stok barang berada di atas batas minimum.
              </div>
            ) : (
              lowStock.map((item) => (
                <div
                  key={item.id}
                  className="px-6 py-3.5 flex items-center justify-between hover:bg-[#FAFAF8]"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-stone-600">
                        {item.code}
                      </span>
                      <span className="text-xs font-medium text-stone-900">{item.name}</span>
                    </div>
                    <div className="text-[11px] text-stone-500 mt-0.5">{item.location_name}</div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-xs font-semibold text-rose-700 tabular-nums">
                      {item.stock_qty} {item.unit_measure}
                    </span>
                    <div className="text-[10px] text-stone-400">Min: {item.min_stock}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Stock Movements Table */}
      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200/80 bg-[#FAFAF8]">
          <h2 className="text-sm font-semibold text-stone-900">Riwayat Mutasi Barang Terbaru</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-stone-200/80 text-[11px] uppercase tracking-wider text-stone-500">
                <th className="py-3 px-6">Tanggal</th>
                <th className="py-3 px-5">Barang</th>
                <th className="py-3 px-5">Jenis Mutasi</th>
                <th className="py-3 px-5 text-right">Perubahan</th>
                <th className="py-3 px-5">Keterangan</th>
                <th className="py-3 px-6">Petugas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {movements.map((m) => (
                <tr key={m.id} className="hover:bg-[#FAFAF8]">
                  <td className="py-3 px-6 font-mono text-stone-500 whitespace-nowrap">
                    {formatDate(m.created_at)}
                  </td>
                  <td className="py-3 px-5">
                    <span className="font-mono text-stone-500 mr-1.5">{m.item_code}</span>
                    <span className="font-medium text-stone-900">{m.item_name}</span>
                  </td>
                  <td className="py-3 px-5">
                    <StatusBadge status={m.movement_type} />
                  </td>
                  <td
                    className={`py-3 px-5 text-right font-mono font-semibold tabular-nums ${
                      m.quantity_change > 0
                        ? 'text-emerald-800'
                        : m.quantity_change < 0
                          ? 'text-rose-700'
                          : 'text-stone-600'
                    }`}
                  >
                    {m.quantity_change > 0 ? `+${m.quantity_change}` : m.quantity_change}
                  </td>
                  <td className="py-3 px-5 text-stone-700">{m.reference_note}</td>
                  <td className="py-3 px-6 text-stone-600">{m.performer_name || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
