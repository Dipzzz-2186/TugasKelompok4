import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import api from '../lib/api';
import { AppLayout } from '../components/AppLayout';
import { StatusBadge } from '../components/StatusBadge';

export function MasterUsersPage() {
  const [units, setUnits] = useState([]);
  const [users, setUsers] = useState([]);
  const [showUnitModal, setShowUnitModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);

  const [unitForm, setUnitForm] = useState({ code: '', name: '', head_name: '' });
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    password: 'password123',
    role: 'auditee',
    unit_id: '',
  });

  const loadData = async () => {
    try {
      const [unitRes, userRes] = await Promise.all([
        api.get('/master/units'),
        api.get('/master/users'),
      ]);
      setUnits(unitRes.data);
      setUsers(userRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddUnit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/master/units', unitForm);
      setShowUnitModal(false);
      setUnitForm({ code: '', name: '', head_name: '' });
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambah unit.');
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('/master/users', userForm);
      setShowUserModal(false);
      setUserForm({ name: '', email: '', password: 'password123', role: 'auditee', unit_id: '' });
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambah user.');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm('Hapus akun pengguna ini?')) return;
    try {
      await api.delete(`/master/users/${id}`);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus user.');
    }
  };

  return (
    <AppLayout
      title="Unit Kerja & Pengguna"
      subtitle="Kelola daftar unit/prodi auditee dan akun pengguna sistem"
      actions={
        <>
          <button
            onClick={() => setShowUnitModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-medium text-stone-700"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Unit Baru</span>
          </button>
          <button
            onClick={() => setShowUserModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111815] hover:bg-[#1E2B25] text-white text-xs font-medium shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Pengguna Baru</span>
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Units List */}
        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-stone-200/80 bg-[#FAFAF8]">
            <h2 className="text-sm font-semibold text-stone-900">Daftar Unit / Prodi</h2>
          </div>
          <div className="divide-y divide-stone-100">
            {units.map((u) => (
              <div key={u.id} className="p-4">
                <div className="text-xs font-mono font-semibold text-emerald-800">{u.code}</div>
                <div className="text-sm font-medium text-stone-900 mt-0.5">{u.name}</div>
                {u.head_name && (
                  <div className="text-xs text-stone-500 mt-0.5">Kepala: {u.head_name}</div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Users Table */}
        <div className="lg:col-span-2 surface-card rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-stone-200/80 bg-[#FAFAF8]">
            <h2 className="text-sm font-semibold text-stone-900">Akun Pengguna</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200/80 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  <th className="py-3 px-5">Nama & Email</th>
                  <th className="py-3 px-5">Role</th>
                  <th className="py-3 px-5">Unit</th>
                  <th className="py-3 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-sm">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#FAFAF8] transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-medium text-stone-900">{u.name}</div>
                      <div className="text-xs font-mono text-stone-500">{u.email}</div>
                    </td>
                    <td className="py-3.5 px-5">
                      <StatusBadge
                        status={u.role === 'admin' ? 'active' : 'observasi'}
                        label={u.role}
                      />
                    </td>
                    <td className="py-3.5 px-5 text-xs text-stone-600">{u.unit_name || '—'}</td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="p-1.5 text-stone-400 hover:text-rose-700 rounded-lg hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Unit */}
      {showUnitModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="surface-card rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-stone-900">Tambah Unit Kerja</h3>
              <button onClick={() => setShowUnitModal(false)} className="text-stone-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddUnit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Kode Unit</label>
                <input
                  type="text"
                  required
                  placeholder="PRODI-BD"
                  value={unitForm.code}
                  onChange={(e) => setUnitForm({ ...unitForm, code: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Nama Unit / Prodi
                </label>
                <input
                  type="text"
                  required
                  placeholder="Program Studi Bisnis Digital"
                  value={unitForm.name}
                  onChange={(e) => setUnitForm({ ...unitForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Nama Pimpinan Unit
                </label>
                <input
                  type="text"
                  value={unitForm.head_name}
                  onChange={(e) => setUnitForm({ ...unitForm, head_name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowUnitModal(false)}
                  className="px-4 py-2 text-xs text-stone-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#111815] rounded-lg"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal User */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="surface-card rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-stone-900">Tambah Pengguna</h3>
              <button onClick={() => setShowUserModal(false)} className="text-stone-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddUser} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={userForm.name}
                  onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Password</label>
                <input
                  type="text"
                  required
                  value={userForm.password}
                  onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Role</label>
                <select
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                >
                  <option value="admin">Admin LPM</option>
                  <option value="auditor">Auditor</option>
                  <option value="auditee">Auditee</option>
                  <option value="pimpinan">Pimpinan</option>
                </select>
              </div>
              {userForm.role === 'auditee' && (
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Unit yang Diwakili
                  </label>
                  <select
                    required
                    value={userForm.unit_id}
                    onChange={(e) => setUserForm({ ...userForm, unit_id: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                  >
                    <option value="">-- Pilih Unit --</option>
                    {units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.code} — {u.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
                  className="px-4 py-2 text-xs text-stone-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#111815] rounded-lg"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
