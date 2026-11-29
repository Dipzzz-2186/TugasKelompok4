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
    <div className="min-h-screen lg:h-screen lg:overflow-hidden grid grid-cols-1 lg:grid-cols-12 bg-[#F4F4F1]">
      {/* Left Photo Panel */}
      <div className="hidden lg:block lg:col-span-7 relative h-full overflow-hidden bg-[#111815]">
        <img
          src="/login-hero.jpg"
          alt="Arsitektur Kampus SI-AMI"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-black/45" />

        <div className="relative z-10 h-full p-10 flex flex-col justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white/15 backdrop-blur-md border border-white/20 text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight leading-none">SI-AMI</div>
              <div className="text-[11px] text-white/75 mt-1 leading-none">
                Audit Mutu Internal
              </div>
            </div>
          </div>

          <div className="max-w-md">
            <h1 className="font-serif text-4xl leading-tight text-white">
              Portal Penjaminan Mutu Akademik
            </h1>
            <p className="text-xs text-white/80 mt-2">
              Evaluasi diri, verifikasi bukti, dan pelaporan standar mutu dalam satu sistem.
            </p>
          </div>
        </div>
      </div>

      {/* Right Login Surface */}
      <div className="lg:col-span-5 h-full flex flex-col justify-center items-center p-6 sm:p-8">
        <div className="w-full max-w-[390px]">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden items-center gap-2.5 mb-6">
            <div className="w-8 h-8 rounded-lg bg-[#111815] text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="text-sm font-bold text-stone-900">SI-AMI</div>
          </div>

          <div className="surface-card rounded-2xl p-7">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-stone-900 tracking-tight">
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

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Alamat Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@siami.ac.id"
                  className="w-full px-3.5 py-2 text-sm bg-[#FAFAF8] border border-stone-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-900/10 focus:border-emerald-800 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2 text-sm bg-[#FAFAF8] border border-stone-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-900/10 focus:border-emerald-800 transition"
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

            <div className="mt-5 pt-4 border-t border-stone-200/80">
              <div className="flex items-center justify-between mb-2">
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
