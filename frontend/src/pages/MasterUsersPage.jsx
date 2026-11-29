import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import api from '../lib/api';
import { AppLayout } from '../components/AppLayout';
import { StatusBadge } from '../components/StatusBadge';

export function MasterUsersPage() {
  const [locations, setLocations] = useState([]);
  const [users, setUsers] = useState([]);
  const [showUserModal, setShowUserModal] = useState(false);

  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    password: 'password123',
    role: 'pemohon',
    location_id: '',
  });

  const loadData = async () => {
    try {
      const [locRes, userRes] = await Promise.all([
        api.get('/master/locations'),
        api.get('/master/users'),
      ]);
      setLocations(locRes.data);
      setUsers(userRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('/master/users', userForm);
      setShowUserModal(false);
      setUserForm({ name: '', email: '', password: 'password123', role: 'pemohon', location_id: '' });
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambah pengguna.');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm('Hapus akun pengguna ini?')) return;
    try {
      await api.delete(`/master/users/${id}`);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus pengguna.');
    }
  };

  return (
    <AppLayout
      title="Pengguna Sistem"
      subtitle="Kelola akun Admin Aset, Petugas Gudang, Unit Pemohon, dan Pimpinan"
      actions={
        <button
          onClick={() => setShowUserModal(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111815] hover:bg-[#1E2B25] text-white text-xs font-medium shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Pengguna Baru</span>
        </button>
      }
    >
      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200/80 bg-[#FAFAF8] text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                <th className="py-3.5 px-6">Nama & Email</th>
                <th className="py-3.5 px-5">Role</th>
                <th className="py-3.5 px-5">Unit / Lokasi</th>
                <th className="py-3.5 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-sm">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#FAFAF8] transition-colors">
                  <td className="py-4 px-6">
                    <div className="font-medium text-stone-900">{u.name}</div>
                    <div className="text-xs font-mono text-stone-500">{u.email}</div>
                  </td>
                  <td className="py-4 px-5">
                    <StatusBadge status={u.role === 'admin' ? 'approved' : 'aset_tetap'} label={u.role} />
                  </td>
                  <td className="py-4 px-5 text-xs text-stone-600">{u.location_name || '—'}</td>
                  <td className="py-4 px-6 text-right">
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
                <label className="block text-xs font-medium text-stone-700 mb-1">Nama Lengkap</label>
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
                  <option value="admin">Admin Aset</option>
                  <option value="petugas">Petugas Gudang</option>
                  <option value="pemohon">Unit / Pemohon</option>
                  <option value="pimpinan">Pimpinan</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Unit / Lokasi (Opsional)</label>
                <select
                  value={userForm.location_id}
                  onChange={(e) => setUserForm({ ...userForm, location_id: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                >
                  <option value="">-- Tidak terikat lokasi --</option>
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>{l.code} — {l.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowUserModal(false)} className="px-4 py-2 text-xs text-stone-600">
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 text-xs font-medium text-white bg-[#111815] rounded-lg">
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
