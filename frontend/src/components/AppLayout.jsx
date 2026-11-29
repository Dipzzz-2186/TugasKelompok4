import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  ArrowLeftRight,
  Wrench,
  MapPin,
  Users,
  FileBarChart2,
  LogOut,
  Boxes,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ROLE_LABELS = {
  admin: 'Admin Aset',
  petugas: 'Petugas Gudang',
  pemohon: 'Unit / Pemohon',
  pimpinan: 'Pimpinan',
};

export function AppLayout({ title, subtitle, actions, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const mainNav = [
    {
      to: '/',
      label: 'Ringkasan Aset',
      icon: LayoutDashboard,
      roles: ['admin', 'petugas', 'pemohon', 'pimpinan'],
    },
    {
      to: '/items',
      label: 'Inventaris Barang',
      icon: Package,
      roles: ['admin', 'petugas', 'pemohon', 'pimpinan'],
    },
    {
      to: '/procurements',
      label: 'Pengadaan Barang',
      icon: ShoppingCart,
      roles: ['admin', 'petugas', 'pemohon', 'pimpinan'],
    },
    {
      to: '/loans',
      label: 'Pinjam & Distribusi',
      icon: ArrowLeftRight,
      roles: ['admin', 'petugas', 'pemohon', 'pimpinan'],
    },
    {
      to: '/maintenance',
      label: 'Pemeliharaan',
      icon: Wrench,
      roles: ['admin', 'petugas', 'pemohon', 'pimpinan'],
    },
  ].filter((item) => item.roles.includes(user?.role));

  const adminNav = [
    {
      to: '/master/locations',
      label: 'Lokasi & Kategori',
      icon: MapPin,
      roles: ['admin'],
    },
    {
      to: '/master/users',
      label: 'Pengguna Sistem',
      icon: Users,
      roles: ['admin'],
    },
    {
      to: '/reports',
      label: 'Laporan Inventaris',
      icon: FileBarChart2,
      roles: ['admin', 'pimpinan', 'petugas'],
    },
  ].filter((item) => item.roles.includes(user?.role));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderNavLink = (item) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.to === '/'}
        className={({ isActive }) =>
          `group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all ${
            isActive
              ? 'bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
              : 'text-[#A3ACA7] hover:bg-white/[0.05] hover:text-white'
          }`
        }
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-emerald-400" />
            )}
            <Icon
              className={`w-4 h-4 shrink-0 ${
                isActive ? 'text-emerald-400' : 'text-[#7B8680] group-hover:text-[#B9C2BD]'
              }`}
            />
            <span>{item.label}</span>
          </>
        )}
      </NavLink>
    );
  };

  return (
    <div className="min-h-screen flex bg-[#F4F4F1] text-stone-900">
      <aside className="no-print w-64 bg-[#111815] text-white flex flex-col justify-between shrink-0 sticky top-0 h-screen border-r border-black/20">
        <div>
          <div className="h-16 px-5 flex items-center gap-3 border-b border-white/[0.08]">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 flex items-center justify-center">
              <Boxes className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight text-white leading-none">
                SI-TKB
              </div>
              <div className="text-[11px] text-[#89948E] mt-1 leading-none">
                Tata Kelola Barang
              </div>
            </div>
          </div>

          <div className="px-3 py-4 space-y-5">
            <div>
              <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#66716B]">
                Operasional Barang
              </div>
              <nav className="space-y-0.5">{mainNav.map(renderNavLink)}</nav>
            </div>

            {adminNav.length > 0 && (
              <div>
                <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#66716B]">
                  Tata Kelola & Laporan
                </div>
                <nav className="space-y-0.5">{adminNav.map(renderNavLink)}</nav>
              </div>
            )}
          </div>
        </div>

        <div className="p-3 border-t border-white/[0.08] bg-[#0D1310]">
          <div className="px-3 py-2.5 rounded-lg bg-white/[0.04] border border-white/[0.06] mb-2">
            <div className="text-xs font-medium text-white truncate">{user?.name}</div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-[11px] text-[#97A29C] truncate">
                {ROLE_LABELS[user?.role]}
                {user?.location_code ? ` · ${user.location_code}` : ''}
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#97A29C] hover:bg-rose-500/10 hover:text-rose-300 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar dari Sesi</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print h-16 bg-[#FFFFFF]/90 backdrop-blur-md border-b border-[#E4E4DF] px-8 flex items-center justify-between sticky top-0 z-10">
          <div>
            <h1 className="text-[15px] font-semibold text-stone-900 tracking-tight">{title}</h1>
            {subtitle && <p className="text-xs text-stone-500 mt-0.5">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-2.5">{actions}</div>}
        </header>

        <main className="flex-1 p-8 max-w-[1280px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
