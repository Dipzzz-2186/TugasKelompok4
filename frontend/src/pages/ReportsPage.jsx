import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import api from '../lib/api';
import { AppLayout } from '../components/AppLayout';
import { StatusBadge } from '../components/StatusBadge';

export function ReportsPage() {
  const [summary, setSummary] = useState(null);
  const [findings, setFindings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/dashboard/summary'), api.get('/findings')])
      .then(([sumRes, findRes]) => {
        setSummary(sumRes.data);
        setFindings(findRes.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout
      title="Laporan Eksekutif Audit Mutu"
      subtitle="Dokumen rekapitulasi kepatuhan unit kerja dan status penyelesaian PTK"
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
          Menyiapkan laporan...
        </div>
      ) : (
        <div className="print-container surface-card rounded-2xl p-8 sm:p-10 space-y-8">
          {/* Report Header */}
          <div className="border-b border-stone-200 pb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-emerald-800 font-semibold">
                Lembaga Penjaminan Mutu · SI-AMI
              </div>
              <h2 className="font-serif text-3xl text-stone-900 mt-1">
                Laporan Eksekutif Audit Mutu Internal
              </h2>
              <p className="text-xs text-stone-500 mt-1">
                Tanggal Terbit: {new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })}
              </p>
            </div>
            <div className="text-right">
              <div className="text-[11px] uppercase tracking-wider text-stone-400 font-semibold">
                Indeks Kepatuhan Rata-rata
              </div>
              <div className="font-serif text-4xl text-emerald-900 tabular-nums mt-0.5">
                {summary?.overall_compliance ?? 0}%
              </div>
            </div>
          </div>

          {/* Unit Compliance Table */}
          <div>
            <h3 className="text-sm font-semibold text-stone-900 mb-3">
              1. Rekapitulasi Skor Kepatuhan per Unit
            </h3>
            <table className="w-full text-left border-collapse border border-stone-200 text-xs">
              <thead>
                <tr className="bg-[#FAFAF8] border-b border-stone-200 text-stone-600">
                  <th className="py-2.5 px-4 border-r border-stone-200">Kode</th>
                  <th className="py-2.5 px-4 border-r border-stone-200">Nama Unit / Prodi</th>
                  <th className="py-2.5 px-4 border-r border-stone-200 text-right">Item Sesuai</th>
                  <th className="py-2.5 px-4 border-r border-stone-200 text-right">Temuan</th>
                  <th className="py-2.5 px-4 text-right">Persentase Skor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {summary?.units?.map((u) => (
                  <tr key={u.unit_id}>
                    <td className="py-2.5 px-4 border-r border-stone-200 font-mono">
                      {u.unit_code}
                    </td>
                    <td className="py-2.5 px-4 border-r border-stone-200 font-medium text-stone-900">
                      {u.unit_name}
                    </td>
                    <td className="py-2.5 px-4 border-r border-stone-200 text-right tabular-nums">
                      {u.sesuai_count}/{u.total_items}
                    </td>
                    <td className="py-2.5 px-4 border-r border-stone-200 text-right tabular-nums">
                      {u.temuan_count}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold text-emerald-900 tabular-nums">
                      {u.compliance_rate}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Findings Summary */}
          <div>
            <h3 className="text-sm font-semibold text-stone-900 mb-3">
              2. Daftar Temuan Ketidaksesuaian (PTK)
            </h3>
            <table className="w-full text-left border-collapse border border-stone-200 text-xs">
              <thead>
                <tr className="bg-[#FAFAF8] border-b border-stone-200 text-stone-600">
                  <th className="py-2.5 px-4 border-r border-stone-200">Unit</th>
                  <th className="py-2.5 px-4 border-r border-stone-200">Kategori</th>
                  <th className="py-2.5 px-4 border-r border-stone-200">Uraian Temuan</th>
                  <th className="py-2.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {findings.map((f) => (
                  <tr key={f.id}>
                    <td className="py-2.5 px-4 border-r border-stone-200 font-mono">
                      {f.unit_code}
                    </td>
                    <td className="py-2.5 px-4 border-r border-stone-200">
                      <StatusBadge status={f.category} />
                    </td>
                    <td className="py-2.5 px-4 border-r border-stone-200 text-stone-800">
                      {f.description}
                    </td>
                    <td className="py-2.5 px-4">
                      <StatusBadge status={f.status} />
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
