const STATUS_CONFIG = {
  sesuai: {
    pill: 'bg-emerald-50/90 text-emerald-900 border-emerald-200/80',
    dot: 'bg-emerald-600',
    label: 'Sesuai',
  },
  closed: {
    pill: 'bg-emerald-50/90 text-emerald-900 border-emerald-200/80',
    dot: 'bg-emerald-600',
    label: 'Closed',
  },
  completed: {
    pill: 'bg-emerald-50/90 text-emerald-900 border-emerald-200/80',
    dot: 'bg-emerald-600',
    label: 'Selesai',
  },
  active: {
    pill: 'bg-emerald-50/90 text-emerald-900 border-emerald-200/80',
    dot: 'bg-emerald-600',
    label: 'Aktif',
  },
  memenuhi: {
    pill: 'bg-emerald-50/90 text-emerald-900 border-emerald-200/80',
    dot: 'bg-emerald-600',
    label: 'Memenuhi',
  },
  observasi: {
    pill: 'bg-sky-50/90 text-sky-900 border-sky-200/80',
    dot: 'bg-sky-600',
    label: 'Observasi',
  },
  submitted: {
    pill: 'bg-sky-50/90 text-sky-900 border-sky-200/80',
    dot: 'bg-sky-600',
    label: 'Diajukan',
  },
  in_progress: {
    pill: 'bg-sky-50/90 text-sky-900 border-sky-200/80',
    dot: 'bg-sky-600',
    label: 'Berlangsung',
  },
  minor: {
    pill: 'bg-amber-50/90 text-amber-900 border-amber-200/80',
    dot: 'bg-amber-600',
    label: 'Minor',
  },
  pending: {
    pill: 'bg-stone-100 text-stone-700 border-stone-200',
    dot: 'bg-stone-400',
    label: 'Menunggu',
  },
  draft: {
    pill: 'bg-stone-100 text-stone-700 border-stone-200',
    dot: 'bg-stone-400',
    label: 'Draft',
  },
  tidak_berlaku: {
    pill: 'bg-stone-100 text-stone-700 border-stone-200',
    dot: 'bg-stone-400',
    label: 'N/A',
  },
  mayor: {
    pill: 'bg-rose-50/90 text-rose-900 border-rose-200/80',
    dot: 'bg-rose-600',
    label: 'Mayor',
  },
  open: {
    pill: 'bg-rose-50/90 text-rose-900 border-rose-200/80',
    dot: 'bg-rose-600',
    label: 'Open',
  },
  belum_memenuhi: {
    pill: 'bg-rose-50/90 text-rose-900 border-rose-200/80',
    dot: 'bg-rose-600',
    label: 'Belum Memenuhi',
  },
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
