import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import api from '../lib/api';
import { formatIDR, formatDate } from '../lib/format';
import { AppLayout } from '../components/AppLayout';
import { StatusBadge } from '../components/StatusBadge';

export function ReportsPage() {
  const [summary, setSummary] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/dashboard/summary'), api.get('/items')])
      .then(([sumRes, itemRes]) => {
        setSummary(sumRes.data);
        setItems(itemRes.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout
      title="Laporan Inventaris & Tata Kelola Barang"
      subtitle="Rekapitulasi nilai aset per lokasi dan daftar seluruh inventaris aktif"
      actions={
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111815] hover:bg-[#1E2B25] text-white text-xs font-medium shadow-sm"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Cetak / Simpan PDF</span>
        </button>
      }
    >
      {loading ? (
        <div className="p-8 surface-card rounded-2xl text-xs text-stone-500">
          Menyiapkan laporan inventaris...
        </div>
      ) : (
        <div className="print-container surface-card rounded-2xl p-8 sm:p-10 space-y-8">
          <div className="border-b border-stone-200 pb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-emerald-800 font-semibold">
                Sistem Informasi Tata Kelola Barang · SI-TKB
              </div>
              <h2 className="font-serif text-3xl text-stone-900 mt-1">
                Laporan Eksekutif Inventaris & Aset
              </h2>
              <p className="text-xs text-stone-500 mt-1">
                Tanggal Terbit: {formatDate(new Date())}
              </p>
            </div>
            <div className="text-right">
              <div className="text-[11px] uppercase tracking-wider text-stone-400 font-semibold">
                Total Valuasi Aset
              </div>
              <div className="font-serif text-3xl text-emerald-900 tabular-nums mt-0.5">
                {formatIDR(summary?.assets?.total_asset_value)}
              </div>
            </div>
          </div>

          {/* Location Valuation Summary */}
          <div>
            <h3 className="text-sm font-semibold text-stone-900 mb-3">
              1. Rekapitulasi Aset per Lokasi / Unit Kerja
            </h3>
            <table className="w-full text-left border-collapse border border-stone-200 text-xs">
              <thead>
                <tr className="bg-[#FAFAF8] border-b border-stone-200 text-stone-600">
                  <th className="py-2.5 px-4 border-r border-stone-200">Kode</th>
                  <th className="py-2.5 px-4 border-r border-stone-200">Lokasi / Unit</th>
                  <th className="py-2.5 px-4 border-r border-stone-200 text-right">Jenis SKU</th>
                  <th className="py-2.5 px-4 border-r border-stone-200 text-right">Total Unit</th>
                  <th className="py-2.5 px-4 text-right">Total Nilai</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {summary?.locations?.map((l) => (
                  <tr key={l.location_id}>
                    <td className="py-2.5 px-4 border-r border-stone-200 font-mono">{l.location_code}</td>
                    <td className="py-2.5 px-4 border-r border-stone-200 font-medium text-stone-900">
                      {l.location_name}
                    </td>
                    <td className="py-2.5 px-4 border-r border-stone-200 text-right tabular-nums">
                      {l.item_count}
                    </td>
                    <td className="py-2.5 px-4 border-r border-stone-200 text-right tabular-nums">
                      {l.total_qty}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold text-emerald-900 tabular-nums">
                      {formatIDR(l.total_value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Full Item Register */}
          <div>
            <h3 className="text-sm font-semibold text-stone-900 mb-3">
              2. Daftar Inventaris Barang Terdaftar
            </h3>
            <table className="w-full text-left border-collapse border border-stone-200 text-xs">
              <thead>
                <tr className="bg-[#FAFAF8] border-b border-stone-200 text-stone-600">
                  <th className="py-2.5 px-4 border-r border-stone-200">Kode</th>
                  <th className="py-2.5 px-4 border-r border-stone-200">Nama Barang</th>
                  <th className="py-2.5 px-4 border-r border-stone-200">Lokasi</th>
                  <th className="py-2.5 px-4 border-r border-stone-200 text-right">Stok</th>
                  <th className="py-2.5 px-4 border-r border-stone-200">Kondisi</th>
                  <th className="py-2.5 px-4 text-right">Subtotal Nilai</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {items.map((it) => (
                  <tr key={it.id}>
                    <td className="py-2.5 px-4 border-r border-stone-200 font-mono">{it.code}</td>
                    <td className="py-2.5 px-4 border-r border-stone-200 font-medium text-stone-900">
                      {it.name}
                    </td>
                    <td className="py-2.5 px-4 border-r border-stone-200 text-stone-600">
                      {it.location_name}
                    </td>
                    <td className="py-2.5 px-4 border-r border-stone-200 text-right font-mono tabular-nums">
                      {it.stock_qty} {it.unit_measure}
                    </td>
                    <td className="py-2.5 px-4 border-r border-stone-200">
                      <StatusBadge status={it.condition_status} />
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                      {formatIDR(Number(it.stock_qty) * Number(it.unit_price))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
