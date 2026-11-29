import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardCheck,
  AlertTriangle,
  Layers,
  Users,
  FileBarChart2,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ROLE_LABELS = {
  admin: 'Admin LPM',
  auditor: 'Auditor Mutu',
  auditee: 'Auditee Unit',
  pimpinan: 'Pimpinan',
};

export function AppLayout({ title, subtitle, actions, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    {
      to: '/',
      label: 'Dashboard',
      icon: LayoutDashboard,
      roles: ['admin', 'auditor', 'auditee', 'pimpinan'],
    },
    {
      to: '/assignments',
      label: user?.role === 'auditee' ? 'Audit Unit Saya' : 'Penugasan Audit',
      icon: ClipboardCheck,
      roles: ['admin', 'auditor', 'auditee', 'pimpinan'],
    },
    {
      to: '/findings',
      label: 'Temuan & PTK',
      icon: AlertTriangle,
      roles: ['admin', 'auditor', 'auditee', 'pimpinan'],
    },
    {
      to: '/master/standards',
      label: 'Standar & Instrumen',
      icon: Layers,
      roles: ['admin'],
    },
    {
      to: '/master/users',
      label: 'Unit & Pengguna',
      icon: Users,
      roles: ['admin'],
    },
    {
      to: '/reports',
      label: 'Laporan Mutu',
      icon: FileBarChart2,
      roles: ['admin', 'pimpinan'],
    },
  ].filter((item) => item.roles.includes(user?.role));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <aside className="no-print w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 sticky top-0 h-screen">
        <div>
          <div className="h-16 px-5 flex items-center gap-2.5 border-b border-slate-200">
            <div className="w-8 h-8 rounded-lg bg-teal-700 text-white flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-slate-900">SI-AMI</div>
              <div className="text-[11px] text-slate-500 leading-none">Audit Mutu Internal</div>
            </div>
          </div>

          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-teal-50 text-teal-800 border border-teal-200/70'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* User Footer */}
        <div className="p-3 border-t border-slate-200">
          <div className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/80 mb-2">
            <div className="text-xs font-semibold text-slate-900 truncate">{user?.name}</div>
            <div className="text-[11px] text-slate-500 truncate">
              {ROLE_LABELS[user?.role]} {user?.unit_code ? `• ${user.unit_code}` : ''}
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-700 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10">
          <div>
            <h1 className="text-base font-semibold text-slate-900">{title}</h1>
            {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-2.5">{actions}</div>}
        </header>

        <main className="flex-1 p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
