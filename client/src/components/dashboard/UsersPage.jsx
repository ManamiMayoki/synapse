import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import { Shield, User as UserIcon } from 'lucide-react';

const FALLBACK_DIRECTORY = [
  {
    id: 'usr_01',
    name: 'Alex Vance',
    email: 'student@synapse.edu',
    role: 'student',
    studentId: 'CSE-2022-042',
    department: 'Computer Science & Engineering',
  },
  {
    id: 'usr_02',
    name: 'Marcus Holloway',
    email: 'staff@synapse.edu',
    role: 'staff',
    staffId: 'STAFF-LAB-09',
    department: 'CSE Systems & Hardware Ops',
  },
  {
    id: 'usr_03',
    name: 'Dr. Evelyn Reed',
    email: 'admin@synapse.edu',
    role: 'admin',
    staffId: 'ADMIN-DIR-01',
    department: 'Computer Science & Engineering',
  },
];

export default function UsersPage() {
  const { user, role } = useAuth();
  const { addToast } = useToast();
  const [usersList, setUsersList] = useState(FALLBACK_DIRECTORY);
  const [loading, setLoading] = useState(false);

  const canManageRoles = role === 'admin' || role === 'staff' || role === 'teacher';

  useEffect(() => {
    let active = true;
    const fetchUsers = async () => {
      if (!canManageRoles) return;
      setLoading(true);
      try {
        const { data } = await api.get('/auth/users');
        if (active && data?.success && Array.isArray(data.users) && data.users.length > 0) {
          setUsersList(data.users);
        }
      } catch {
        // Retain fallback directory when offline or unauthorized
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchUsers();
    return () => {
      active = false;
    };
  }, [canManageRoles]);

  const handleRoleChange = async (userId, newRole) => {
    try {
      const { data } = await api.patch(`/auth/users/${userId}/role`, { role: newRole });
      if (data?.success) {
        setUsersList((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: data.user.role } : u))
        );
        addToast(data.message || `Role updated to ${newRole}.`, 'success', 'Permissions');
      }
    } catch (err) {
      addToast(err.message || 'Failed to update role.', 'error', 'Permissions');
    }
  };

  const getRoleBadgeClass = (r) => {
    if (r === 'admin') return 'bg-[#eef5f0] text-[#1B4332] border-[#b7d4c2]';
    if (r === 'staff' || r === 'teacher') return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-[#F6F8F7] text-[#6B7280] border-[#E2E8E5]';
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#111827] tracking-tight">Users</h2>
          <p className="text-sm text-[#6B7280]">
            Department account directory and role permissions
          </p>
        </div>
        <span className="px-3.5 py-1.5 rounded-full bg-white border border-[#E2E8E5] text-xs font-semibold text-[#1B4332] self-start sm:self-auto">
          Signed in as {user?.name || 'User'} ({role})
        </span>
      </div>

      {/* Current User Card */}
      <div className="rounded-[20px] bg-white border border-[#E2E8E5] shadow-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-full bg-[#eef5f0] border border-[#d8e9de] flex items-center justify-center text-[#1B4332]">
            <UserIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#111827]">{user?.name || 'Department Member'}</h3>
            <p className="text-xs text-[#6B7280]">{user?.email || 'No email'}</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          {user?.studentId && (
            <span className="px-3 py-1 rounded-full bg-[#F6F8F7] border border-[#E2E8E5] font-mono text-xs text-[#111827]">
              {user.studentId}
            </span>
          )}
          <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase border ${getRoleBadgeClass(role)}`}>
            {role}
          </span>
        </div>
      </div>

      {/* Directory / RBAC Table */}
      <div className="rounded-[20px] bg-white border border-[#E2E8E5] shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8E5] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className="w-4 h-4 text-[#1B4332]" />
            <h3 className="text-base font-bold text-[#111827]">
              {canManageRoles ? 'Role & Access Directory' : 'Department Directory'}
            </h3>
          </div>
          <span className="text-xs text-[#6B7280] font-medium">
            {loading ? 'Loading...' : `${usersList.length} accounts`}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#111827]">
            <thead className="bg-[#F6F8F7] border-b border-[#E2E8E5] text-[#6B7280] uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-6 py-3 font-semibold">User</th>
                <th className="px-6 py-3 font-semibold">ID</th>
                <th className="px-6 py-3 font-semibold">Role</th>
                {role === 'admin' && (
                  <th className="px-6 py-3 font-semibold text-right">Update Role</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8E5]">
              {usersList.map((u) => (
                <tr key={u.id} className="hover:bg-[#F6F8F7]/60 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-[#111827]">{u.name}</p>
                    <p className="text-xs text-[#6B7280]">{u.email}</p>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-[#6B7280]">
                    {u.studentId || u.staffId || 'CSE-DEPT'}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase border ${getRoleBadgeClass(u.role)}`}>
                      {u.role}
                    </span>
                  </td>
                  {role === 'admin' && (
                    <td className="px-6 py-4 text-right">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className="px-3 py-1.5 rounded-full bg-white border border-[#E2E8E5] text-xs text-[#111827] focus:outline-none focus:border-[#1B4332] cursor-pointer"
                      >
                        <option value="student">Student</option>
                        <option value="staff">Staff</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
