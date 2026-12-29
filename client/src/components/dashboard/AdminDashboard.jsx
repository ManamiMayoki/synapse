import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLabData } from '../../context/LabDataContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import StatCard from '../common/StatCard';
import StatusBadge from '../common/StatusBadge';
import AnalyticsBarChart from './AnalyticsBarChart';
import ProgressGaugeCard from './ProgressGaugeCard';
import { Box, Users, AlertTriangle } from 'lucide-react';

export default function AdminDashboard() {
  const { workstations, tickets, inventory, checkouts, rooms } = useLabData();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'risks' | 'users' | 'audit'
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);

  useEffect(() => {
    if (activeTab !== 'audit') return;
    let cancelled = false;
    setAuditLoading(true);
    api
      .get('/audit?limit=100')
      .then((res) => {
        if (!cancelled) setAuditLogs(res.data.logs || []);
      })
      .catch((err) => {
        if (!cancelled) addToast(err.message || 'Failed to load audit log', 'error');
      })
      .finally(() => {
        if (!cancelled) setAuditLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, addToast]);
  const [usersList, setUsersList] = useState([]);

  useEffect(() => {
    if (activeTab !== 'users') return;
    let cancelled = false;
    api
      .get('/auth/users')
      .then((res) => {
        if (!cancelled && Array.isArray(res.data?.users)) {
          setUsersList(res.data.users);
        }
      })
      .catch((err) => {
        if (!cancelled) addToast(err.message || 'Failed to load users', 'error');
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, addToast]);

  const handleRoleChange = async (userId, newRole) => {
    try {
      const { data } = await api.patch(`/auth/users/${userId}/role`, { role: newRole });
      if (data?.success) {
        setUsersList((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: data.user.role } : u))
        );
        addToast(data.message || `User role updated to ${newRole}.`, 'success', 'Permissions');
      }
    } catch (err) {
      addToast(err.message || 'Failed to update role.', 'error', 'Permissions');
    }
  };

  const workingStations = workstations.filter(
    (w) => w.status === 'healthy' || w.status === 'Working' || w.status === 'Fixed'
  ).length;
  const totalStations = workstations.length || 128;
  const openTickets = tickets.filter((t) => t.status !== 'resolved');
  const resolvedCount = tickets.filter((t) => t.status === 'resolved').length;
  const inProgressCount = tickets.filter((t) => t.status === 'in_progress').length;
  const pendingCount = tickets.filter((t) => t.status === 'pending').length;
  const resolutionPct = tickets.length
    ? Math.round((resolvedCount / tickets.length) * 100)
    : 100;

  const totalAssets = inventory.reduce((acc, i) => acc + (i.totalQty || 0), 0);
  const activeLoans = checkouts.filter((c) => c.status === 'active').length;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-[#6B7280] mt-0.5">
            Infrastructure overview, workstation telemetry, and role governance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => navigate('/lab3d')}
            className="px-4 py-2.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-colors shadow-xs"
          >
            <Box className="w-4 h-4" />
            <span>3D Lab Floor</span>
          </button>

          <button
            onClick={() => navigate('/users')}
            className="px-4 py-2.5 rounded-full bg-white hover:bg-[#F6F8F7] text-[#111827] border border-[#E2E8E5] text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-colors"
          >
            <Users className="w-4 h-4 text-[#1B4332]" />
            <span>Manage Users</span>
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          variant="primary"
          title="Working Stations"
          value={workingStations}
          change={`${Math.round((workingStations / totalStations) * 100)}%`}
          subtitle={`of ${totalStations} lab PCs`}
          onClick={() => navigate('/lab3d')}
        />

        <StatCard
          title="Total Assets"
          value={totalAssets}
          change={`${activeLoans} loaned`}
          changeType="positive"
          subtitle="Inventory units"
          onClick={() => navigate('/inventory')}
        />

        <StatCard
          title="Open Tickets"
          value={openTickets.length}
          change={`${inProgressCount} active`}
          changeType={openTickets.length > 0 ? 'warning' : 'positive'}
          subtitle="Maintenance queue"
          onClick={() => navigate('/tickets')}
        />

        <StatCard
          title="Department Labs"
          value={(rooms || []).length || 4}
          change="Online"
          changeType="positive"
          subtitle="All floors connected"
          onClick={() => navigate('/lab3d')}
        />
      </div>

      {/* Minimal Pill Tabs */}
      <div className="flex items-center space-x-2">
        {[
          { id: 'overview', label: 'Analytics Overview' },
          { id: 'risks', label: 'Failure Alerts' },
          { id: 'users', label: 'Permissions' },
          { id: 'audit', label: 'Audit Log' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-[#1B4332] text-white'
                : 'bg-white text-[#6B7280] border border-[#E2E8E5] hover:text-[#111827]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5">
              <AnalyticsBarChart title="Lab Activity" />
            </div>

            <div className="lg:col-span-4">
              <ProgressGaugeCard
                title="Ticket Progress"
                percentage={resolutionPct}
                subtitle="Resolved"
                completed={resolvedCount}
                inProgress={inProgressCount}
                pending={pendingCount}
              />
            </div>

            <div className="lg:col-span-3 rounded-[20px] bg-white border border-[#E2E8E5] shadow-card p-6 flex flex-col justify-between">
              <h3 className="text-base font-bold text-[#111827] mb-3">Lab Rooms</h3>
              <div className="space-y-3 flex-1">
                {(rooms || []).slice(0, 4).map((r) => (
                  <div
                    key={r.roomId || r.id}
                    className="flex items-center justify-between text-xs py-1.5 border-b border-[#E2E8E5] last:border-b-0"
                  >
                    <div>
                      <p className="font-semibold text-[#111827]">{r.roomCode}</p>
                      <p className="text-[11px] text-[#6B7280]">{r.floor}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#eef5f0] text-[#1B4332] font-semibold">
                      {r.totalPcs} PCs
                    </span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => navigate('/lab3d')}
                className="mt-4 w-full py-2.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white text-xs font-semibold transition-colors"
              >
                Inspect 3D Labs
              </button>
            </div>
          </div>

          {/* Activity & Ticket List */}
          <div className="rounded-[20px] bg-white border border-[#E2E8E5] shadow-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#111827]">Recent Incidents</h3>
              <button
                onClick={() => navigate('/tickets')}
                className="px-3.5 py-1.5 rounded-full border border-[#E2E8E5] hover:bg-[#F6F8F7] text-xs font-semibold text-[#111827]"
              >
                Manage Queue
              </button>
            </div>

            <div className="divide-y divide-[#E2E8E5]">
              {tickets.slice(0, 5).map((t) => (
                <div
                  key={t.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <span className="w-9 h-9 rounded-full bg-[#eef5f0] text-[#1B4332] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      {t.category?.slice(0, 2).toUpperCase() || 'PC'}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#111827] truncate">
                        {t.title}
                      </p>
                      <p className="text-xs text-[#6B7280] truncate">
                        <span className="font-mono text-[#1B4332]">{t.workstationId}</span> • {t.reporter}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={t.status} size="xs" />
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {activeTab === 'risks' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { id: 'Lab201-R01-C01-P4', risk: 78, alert: 'Thermal gradient variance on GPU fan #2', rec: 'Inspect heatsink mounting and replace thermal paste.' },
            { id: 'Lab201-R02-C02-P1', risk: 65, alert: 'Elevated PSU ripple during peak load', rec: 'Swap 650W PSU with spare unit.' },
            { id: 'Lab302-R01-C01-P2', risk: 52, alert: 'PCIe bus retransmissions detected', rec: 'Replace PCIe 4.0 riser cable.' },
          ].map((station, idx) => (
            <div
              key={idx}
              className="p-6 rounded-[20px] bg-white border border-[#E2E8E5] shadow-card space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-bold text-[#111827]">
                  {station.id}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                  {station.risk}% Risk
                </span>
              </div>
              <div className="flex items-start space-x-2 text-xs text-[#6B7280]">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{station.alert}</span>
              </div>
              <p className="text-xs text-[#1B4332] bg-[#eef5f0] p-3 rounded-xl border border-[#d8e9de]">
                {station.rec}
              </p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'users' && (
        <div className="rounded-[20px] bg-white border border-[#E2E8E5] shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-[#111827]">
              <thead className="bg-[#F6F8F7] border-b border-[#E2E8E5] text-[#6B7280] uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-6 py-3 font-semibold">User</th>
                  <th className="px-6 py-3 font-semibold">Department ID</th>
                  <th className="px-6 py-3 font-semibold">Role</th>
                  <th className="px-6 py-3 font-semibold text-right">Modify Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8E5]">
                {usersList.map((u) => (
                  <tr key={u.id} className="hover:bg-[#F6F8F7]/60">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#111827]">{u.name}</p>
                      <p className="text-xs text-[#6B7280]">{u.email}</p>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-[#6B7280]">
                      {u.studentId || u.staffId}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#eef5f0] text-[#1B4332] border border-[#d8e9de] text-xs font-semibold uppercase">
                        {u.role}
                      </span>
                    </td>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="rounded-[20px] bg-white border border-[#E2E8E5] shadow-card overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E8E5] flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#111827]">Activity Audit Log</h3>
              <p className="text-xs text-[#6B7280] mt-0.5">
                Latest 100 recorded actions across role changes, seating, tickets and inventory
              </p>
            </div>
            <span className="text-xs font-semibold text-[#1B4332] bg-[#D8F3DC] px-3 py-1 rounded-full">
              {auditLogs.length} entries
            </span>
          </div>
          {auditLoading ? (
            <div className="px-6 py-10 text-center text-sm text-[#6B7280]">Loading audit log…</div>
          ) : auditLogs.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-[#6B7280]">No audit entries recorded yet.</div>
          ) : (
            <div className="overflow-x-auto max-h-[460px]">
              <table className="w-full text-left">
                <thead className="bg-[#F8FAF9] text-[11px] uppercase tracking-wider text-[#6B7280]">
                  <tr>
                    <th className="px-6 py-3 font-semibold">When</th>
                    <th className="px-6 py-3 font-semibold">Actor</th>
                    <th className="px-6 py-3 font-semibold">Action</th>
                    <th className="px-6 py-3 font-semibold">Target</th>
                    <th className="px-6 py-3 font-semibold">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8E5] text-xs text-[#111827]">
                  {auditLogs.map((log) => (
                    <tr key={log._id}>
                      <td className="px-6 py-3 whitespace-nowrap text-[#6B7280]">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-3 whitespace-nowrap font-semibold">
                        {log.actorName}
                        <span className="ml-1 text-[10px] uppercase text-[#6B7280]">({log.actorRole})</span>
                      </td>
                      <td className="px-6 py-3 whitespace-nowrap font-mono text-[#1B4332]">{log.action}</td>
                      <td className="px-6 py-3 whitespace-nowrap text-[#6B7280]">
                        {log.targetType}{log.targetId ? `:${log.targetId}` : ''}
                      </td>
                      <td className="px-6 py-3 max-w-md truncate text-[#6B7280]">{log.details || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
