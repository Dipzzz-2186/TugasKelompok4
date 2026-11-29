const STATUS_STYLES = {
  // Auditor statuses & Finding categories
  sesuai: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  closed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  memenuhi: 'bg-emerald-50 text-emerald-700 border-emerald-200',

  observasi: 'bg-sky-50 text-sky-700 border-sky-200',
  submitted: 'bg-sky-50 text-sky-700 border-sky-200',
  in_progress: 'bg-sky-50 text-sky-700 border-sky-200',

  minor: 'bg-amber-50 text-amber-700 border-amber-200',
  pending: 'bg-slate-100 text-slate-600 border-slate-200',
  draft: 'bg-slate-100 text-slate-600 border-slate-200',
  tidak_berlaku: 'bg-slate-100 text-slate-600 border-slate-200',

  mayor: 'bg-rose-50 text-rose-700 border-rose-200',
  open: 'bg-rose-50 text-rose-700 border-rose-200',
  belum_memenuhi: 'bg-rose-50 text-rose-700 border-rose-200',
};

const STATUS_LABELS = {
  sesuai: 'Sesuai',
  observasi: 'Observasi',
  minor: 'Minor',
  mayor: 'Mayor',
  pending: 'Menunggu',
  in_progress: 'Berlangsung',
  submitted: 'Diajukan',
  completed: 'Selesai',
  open: 'Open',
  closed: 'Closed',
  active: 'Aktif',
  draft: 'Draft',
  memenuhi: 'Memenuhi',
  belum_memenuhi: 'Belum Memenuhi',
  tidak_berlaku: 'N/A',
};

export function StatusBadge({ status, label }) {
  const key = (status || 'pending').toLowerCase();
  const classes = STATUS_STYLES[key] || 'bg-slate-100 text-slate-700 border-slate-200';
  const text = label || STATUS_LABELS[key] || status;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${classes}`}
    >
      {text}
    </span>
  );
}
