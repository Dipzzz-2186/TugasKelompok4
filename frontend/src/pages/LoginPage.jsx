import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { label: 'Admin LPM', role: 'Pengelola', email: 'admin@siami.ac.id' },
  { label: 'Auditor', role: 'Pemeriksa', email: 'auditor@siami.ac.id' },
  { label: 'Auditee', role: 'Prodi SI', email: 'auditee@siami.ac.id' },
  { label: 'Pimpinan', role: 'Eksekutif', email: 'pimpinan@siami.ac.id' },
];

const AUDIT_CYCLE = [
  {
    step: '01',
    title: 'Evaluasi Diri & Unggah Bukti',
    desc: 'Unit kerja melengkapi instrumen standar beserta dokumen evidence terverifikasi.',
  },
  {
    step: '02',
    title: 'Pemeriksaan & Penerbitan PTK',
    desc: 'Auditor menetapkan skor kepatuhan serta mencatat temuan observasi, minor, atau mayor.',
  },
  {
    step: '03',
    title: 'Tindak Lanjut & Pelaporan',
    desc: 'Verifikasi perbaikan hingga berstatus closed dan rekapitulasi laporan eksekutif.',
  },
];

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal masuk. Periksa koneksi server atau kredensial.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password123');
    setError('');
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F4F4F1]">
      {/* Left Architectural Panel */}
      <div className="hidden lg:flex lg:col-span-7 bg-[#111815] bg-arch-grid text-white p-12 xl:p-16 flex-col justify-between relative overflow-hidden">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-white">SI-AMI</div>
            <div className="text-[11px] text-[#8B9790]">Sistem Informasi Audit Mutu Internal</div>
          </div>
        </div>

        <div className="max-w-xl my-auto py-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[11px] font-mono text-emerald-300 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>SIKLUS PENJAMINAN MUTU TERINTEGRASI</span>
          </div>

          <h1 className="font-serif text-5xl xl:text-[54px] leading-[1.08] tracking-tight text-white">
            Kendali mutu akademik yang terukur, transparan, dan terdokumentasi.
          </h1>

          <p className="text-sm text-[#9CA8A1] leading-relaxed mt-5 max-w-lg">
            Satukan proses penjadwalan audit, pengumpulan bukti evaluasi diri, pelacakan temuan PTK,
            hingga laporan capaian standar dalam satu ruang kerja terstruktur.
          </p>

          <div className="mt-10 pt-8 border-t border-white/10 space-y-5">
            {AUDIT_CYCLE.map((item) => (
              <div key={item.step} className="flex items-start gap-4">
                <span className="font-mono text-xs font-semibold text-emerald-400 pt-0.5">
                  {item.step}
                </span>
                <div>
                  <div className="text-sm font-medium text-white">{item.title}</div>
                  <div className="text-xs text-[#89958E] mt-0.5 leading-relaxed">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-xs text-[#6B7770] font-mono">
          Lembaga Penjaminan Mutu · Express + React + MySQL
        </div>
      </div>

      {/* Right Login Surface */}
      <div className="lg:col-span-5 flex flex-col justify-center items-center p-6 sm:p-10">
        <div className="w-full max-w-[400px]">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden items-center gap-2.5 mb-8">
            <div className="w-8 h-8 rounded-lg bg-[#111815] text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="text-sm font-bold text-stone-900">SI-AMI</div>
          </div>

          <div className="surface-card rounded-2xl p-8">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-stone-900 tracking-tight">
                Masuk ke Portal Mutu
              </h2>
              <p className="text-xs text-stone-500 mt-1">
                Masukkan kredensial akun Anda untuk melanjutkan.
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5">
                  Alamat Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@siami.ac.id"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-stone-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-900/10 focus:border-emerald-800 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-stone-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-900/10 focus:border-emerald-800 transition"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#111815] hover:bg-[#1D2823] disabled:opacity-60 text-white text-sm font-medium py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <span>{submitting ? 'Memverifikasi...' : 'Masuk ke Sistem'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-stone-200/80">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                  Akses Demo Cepat
                </span>
                <span className="text-[11px] font-mono text-stone-400">pass: password123</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_ACCOUNTS.map((acc) => {
                  const selected = email === acc.email;
                  return (
                    <button
                      key={acc.email}
                      type="button"
                      onClick={() => fillDemo(acc.email)}
                      className={`text-left px-3 py-2 rounded-lg border transition-all ${
                        selected
                          ? 'border-emerald-800 bg-emerald-50/70'
                          : 'border-stone-200 bg-[#FAFAF8] hover:border-stone-300 hover:bg-white'
                      }`}
                    >
                      <div className="text-xs font-semibold text-stone-900">{acc.label}</div>
                      <div className="text-[11px] text-stone-500">{acc.role}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
