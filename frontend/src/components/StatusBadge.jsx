const STATUS_CONFIG = {
  baik: { pill: 'bg-emerald-50/90 text-emerald-900 border-emerald-200/80', dot: 'bg-emerald-600', label: 'Baik' },
  approved: { pill: 'bg-emerald-50/90 text-emerald-900 border-emerald-200/80', dot: 'bg-emerald-600', label: 'Disetujui' },
  received: { pill: 'bg-emerald-50/90 text-emerald-900 border-emerald-200/80', dot: 'bg-emerald-600', label: 'Diterima' },
  returned: { pill: 'bg-emerald-50/90 text-emerald-900 border-emerald-200/80', dot: 'bg-emerald-600', label: 'Dikembalikan' },
  resolved: { pill: 'bg-emerald-50/90 text-emerald-900 border-emerald-200/80', dot: 'bg-emerald-600', label: 'Selesai' },
  masuk: { pill: 'bg-emerald-50/90 text-emerald-900 border-emerald-200/80', dot: 'bg-emerald-600', label: 'Masuk' },
  kembali: { pill: 'bg-emerald-50/90 text-emerald-900 border-emerald-200/80', dot: 'bg-emerald-600', label: 'Kembali' },

  aset_tetap: { pill: 'bg-sky-50/90 text-sky-900 border-sky-200/80', dot: 'bg-sky-600', label: 'Aset Tetap' },
  habis_pakai: { pill: 'bg-stone-100 text-stone-700 border-stone-200', dot: 'bg-stone-500', label: 'Habis Pakai' },
  peminjaman: { pill: 'bg-sky-50/90 text-sky-900 border-sky-200/80', dot: 'bg-sky-600', label: 'Peminjaman' },
  pengambilan: { pill: 'bg-amber-50/90 text-amber-900 border-amber-200/80', dot: 'bg-amber-600', label: 'Pengambilan' },
  in_repair: { pill: 'bg-sky-50/90 text-sky-900 border-sky-200/80', dot: 'bg-sky-600', label: 'Dalam Perbaikan' },
  pinjam: { pill: 'bg-sky-50/90 text-sky-900 border-sky-200/80', dot: 'bg-sky-600', label: 'Pinjam' },

  pending: { pill: 'bg-amber-50/90 text-amber-900 border-amber-200/80', dot: 'bg-amber-600', label: 'Menunggu' },
  reported: { pill: 'bg-amber-50/90 text-amber-900 border-amber-200/80', dot: 'bg-amber-600', label: 'Dilaporkan' },
  rusak_ringan: { pill: 'bg-amber-50/90 text-amber-900 border-amber-200/80', dot: 'bg-amber-600', label: 'Rusak Ringan' },
  penyesuaian: { pill: 'bg-stone-100 text-stone-700 border-stone-200', dot: 'bg-stone-500', label: 'Penyesuaian' },

  rusak_berat: { pill: 'bg-rose-50/90 text-rose-900 border-rose-200/80', dot: 'bg-rose-600', label: 'Rusak Berat' },
  rejected: { pill: 'bg-rose-50/90 text-rose-900 border-rose-200/80', dot: 'bg-rose-600', label: 'Ditolak' },
  keluar: { pill: 'bg-rose-50/90 text-rose-900 border-rose-200/80', dot: 'bg-rose-600', label: 'Keluar' },
  dihapuskan: { pill: 'bg-stone-200 text-stone-700 border-stone-300', dot: 'bg-stone-600', label: 'Dihapuskan' },
  disposed: { pill: 'bg-stone-200 text-stone-700 border-stone-300', dot: 'bg-stone-600', label: 'Afkir / Dihapus' },
};

export function StatusBadge({ status, label }) {
  const key = (status || 'pending').toLowerCase();
  const cfg = STATUS_CONFIG[key] || {
    pill: 'bg-stone-100 text-stone-700 border-stone-200',
    dot: 'bg-stone-500',
    label: status,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${cfg.pill}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      <span>{label || cfg.label}</span>
    </span>
  );
}
