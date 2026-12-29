import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLabData } from '../../context/LabDataContext';
import StatCard from '../common/StatCard';
import StatusBadge from '../common/StatusBadge';
import Modal from '../common/Modal';
import AnalyticsBarChart from './AnalyticsBarChart';
import ProgressGaugeCard from './ProgressGaugeCard';
import {
  Box,
  Plus,
  Search,
  Armchair,
  MapPin,
  Calendar,
} from 'lucide-react';

export default function StudentDashboard() {
  const { user } = useAuth();
  const {
    checkouts,
    tickets,
    inventory,
    checkoutItem,
    returnItem,
    workstations,
    rooms,
    vacateSeat,
  } = useLabData();
  const navigate = useNavigate();

  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [selectedGearId, setSelectedGearId] = useState('');
  const [loanDays, setLoanDays] = useState(7);
  const [searchQuery, setSearchQuery] = useState('');

  const studentTag =
    user?.batch && user?.studentId
      ? `${user.studentId}-${user.batch}`
      : user?.studentId;

  const mySeat = workstations.find((w) => {
    if (!w.allocatedTo) return false;
    const a = w.allocatedTo;
    return (
      (user?.studentId && a.studentId === user.studentId) ||
      (studentTag && a.tag === studentTag) ||
      (user?.name && a.studentName?.toLowerCase() === user.name?.toLowerCase())
    );
  });

  const myCheckouts = checkouts.filter(
    (c) => c.studentId === user?.studentId || c.studentName === user?.name
  );
  const myActiveLoans = myCheckouts.filter((c) => c.status === 'active');

  const workingStations = workstations.filter(
    (w) => w.status === 'healthy' || w.status === 'Working' || w.status === 'Fixed'
  ).length;
  const totalStations = workstations.length || 128;
  const resolvedCount = tickets.filter((t) => t.status === 'resolved').length;
  const inProgressCount = tickets.filter((t) => t.status === 'in_progress').length;
  const pendingCount = tickets.filter((t) => t.status === 'pending').length;
  const resolutionPct = tickets.length
    ? Math.round((resolvedCount / tickets.length) * 100)
    : 100;

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    if (!selectedGearId) return;

    checkoutItem({
      itemId: selectedGearId,
      studentId: user?.studentId || 'CSE-2022-042',
      studentName: user?.name || 'Student',
      days: Number(loanDays) || 7,
    });

    setCheckoutModalOpen(false);
    setSelectedGearId('');
  };

  const filteredInventory = inventory.filter(
    (i) =>
      i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalInventoryAvailable = inventory.reduce(
    (acc, i) => acc + (i.availableQty || 0),
    0
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-[#6B7280] mt-0.5">
            Monitor lab availability, hardware loans, and incident reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => navigate('/lab3d')}
            className="px-4 py-2.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-colors shadow-xs"
          >
            <Box className="w-4 h-4" />
            <span>Explore 3D Labs</span>
          </button>

          <button
            onClick={() => setCheckoutModalOpen(true)}
            className="px-4 py-2.5 rounded-full bg-white hover:bg-[#F6F8F7] text-[#111827] border border-[#E2E8E5] text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-colors"
          >
            <Plus className="w-4 h-4 text-[#1B4332]" />
            <span>Borrow Gear</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row (1 primary dark-green + 3 white cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          variant="primary"
          title="Working Stations"
          value={workingStations}
          change={`${Math.round((workingStations / totalStations) * 100)}%`}
          subtitle={`of ${totalStations} PCs ready`}
          onClick={() => navigate('/lab3d')}
        />

        <StatCard
          title="Active Loans"
          value={myActiveLoans.length}
          change={myActiveLoans.length > 0 ? 'On Loan' : 'Clear'}
          changeType={myActiveLoans.length > 0 ? 'warning' : 'positive'}
          subtitle="Checked-out hardware"
          onClick={() => navigate('/inventory')}
        />

        <StatCard
          title="Available Gear"
          value={totalInventoryAvailable}
          change={`${inventory.length} SKUs`}
          changeType="positive"
          subtitle="Ready for checkout"
          onClick={() => navigate('/inventory')}
        />

        <StatCard
          title="Open Tickets"
          value={pendingCount + inProgressCount}
          change={`${resolvedCount} completed`}
          changeType="neutral"
          subtitle="Maintenance queue"
          onClick={() => navigate('/tickets')}
        />
      </div>

      {/* Middle Analytics & Widgets Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5">
          <AnalyticsBarChart title="Lab Utilization" />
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

        {/* Assigned Workstation / Quick Lab Card */}
        <div className="lg:col-span-3 rounded-[20px] bg-white border border-[#E2E8E5] shadow-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#111827]">Workstation</h3>
              <span className="w-8 h-8 rounded-full bg-[#eef5f0] text-[#1B4332] flex items-center justify-center">
                <Armchair className="w-4 h-4" />
              </span>
            </div>

            {mySeat ? (
              <div className="space-y-2">
                <p className="font-mono text-lg font-bold text-[#1B4332]">
                  {mySeat.pcId}
                </p>
                <p className="text-xs text-[#6B7280]">
                  {mySeat.roomName || mySeat.roomId}
                </p>
                <StatusBadge status={mySeat.status} size="xs" />
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-sm font-semibold text-[#111827]">
                  {(rooms || []).length} Labs Available
                </p>
                <p className="text-xs text-[#6B7280] leading-relaxed">
                  Sit at any vacant Working PC or locate one in the 3D lab map.
                </p>
              </div>
            )}
          </div>

          <div className="pt-4 space-y-2">
            <button
              onClick={() => navigate('/lab3d')}
              className="w-full py-2.5 px-4 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Open 3D Lab Map</span>
            </button>
            {mySeat && (
              <button
                onClick={() => vacateSeat(mySeat.pcId)}
                className="w-full py-2 px-4 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition-colors"
              >
                Vacate Seat
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Activity & Equipment Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Tickets */}
        <div className="lg:col-span-7 rounded-[20px] bg-white border border-[#E2E8E5] shadow-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[#111827]">Recent Tickets</h3>
            <button
              onClick={() => navigate('/tickets')}
              className="px-3.5 py-1.5 rounded-full border border-[#E2E8E5] hover:bg-[#F6F8F7] text-xs font-semibold text-[#111827] transition-colors"
            >
              View All
            </button>
          </div>

          {tickets.length === 0 ? (
            <p className="text-sm text-[#6B7280] py-8 text-center">
              No maintenance tickets logged.
            </p>
          ) : (
            <div className="divide-y divide-[#E2E8E5]">
              {tickets.slice(0, 4).map((t) => (
                <div
                  key={t.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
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
          )}
        </div>

        {/* My Borrowed Equipment */}
        <div className="lg:col-span-5 rounded-[20px] bg-white border border-[#E2E8E5] shadow-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[#111827]">Checked-Out Gear</h3>
            <button
              onClick={() => setCheckoutModalOpen(true)}
              className="px-3.5 py-1.5 rounded-full border border-[#E2E8E5] hover:bg-[#F6F8F7] text-xs font-semibold text-[#111827] transition-colors"
            >
              + Borrow
            </button>
          </div>

          {myCheckouts.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-sm text-[#6B7280]">No equipment currently borrowed.</p>
              <button
                onClick={() => setCheckoutModalOpen(true)}
                className="px-4 py-2 rounded-full bg-[#F6F8F7] border border-[#E2E8E5] text-xs font-semibold text-[#111827] hover:bg-[#eef5f0]"
              >
                Browse Inventory
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8E5]">
              {myCheckouts.slice(0, 4).map((loan) => (
                <div
                  key={loan.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#111827] truncate">
                      {loan.itemName}
                    </p>
                    <p className="text-xs text-[#6B7280] flex items-center space-x-2 mt-0.5">
                      <span className="font-mono">{loan.sku}</span>
                      <span>•</span>
                      <span className="inline-flex items-center space-x-1">
                        <Calendar className="w-3 h-3" />
                        <span>{loan.dueDate}</span>
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center space-x-2 shrink-0">
                    <StatusBadge status={loan.status} size="xs" />
                    {loan.status === 'active' && (
                      <button
                        onClick={() => returnItem(loan.id)}
                        className="px-2.5 py-1 rounded-full bg-[#F6F8F7] border border-[#E2E8E5] hover:bg-[#eef5f0] text-xs font-semibold text-[#111827]"
                      >
                        Return
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Equipment Checkout Modal */}
      <Modal
        isOpen={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
        title="Hardware Asset Checkout"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleCheckoutSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-[#111827] mb-1.5">
              Select Hardware
            </label>
            <div className="relative mb-2">
              <Search className="w-4 h-4 text-[#6B7280] absolute left-4 top-3" />
              <input
                type="text"
                placeholder="Search Arduino, Raspberry Pi, Oscilloscope..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] focus:outline-none focus:border-[#1B4332]"
              />
            </div>

            <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
              {filteredInventory.map((item) => (
                <div
                  key={item.id}
                  onClick={() => item.availableQty > 0 && setSelectedGearId(item.id)}
                  className={`p-3.5 rounded-2xl border text-sm cursor-pointer flex items-center justify-between transition-all ${
                    selectedGearId === item.id
                      ? 'bg-[#eef5f0] border-[#1B4332] text-[#1B4332] font-semibold'
                      : item.availableQty > 0
                      ? 'bg-white border-[#E2E8E5] hover:border-forest-300 text-[#111827]'
                      : 'bg-[#F6F8F7] opacity-40 cursor-not-allowed text-[#6B7280]'
                  }`}
                >
                  <div>
                    <p className="font-semibold text-[#111827]">{item.name}</p>
                    <p className="text-xs text-[#6B7280]">{item.specs}</p>
                  </div>
                  <span
                    className={`font-mono text-xs font-bold ${
                      item.availableQty > 0 ? 'text-[#40916C]' : 'text-rose-600'
                    }`}
                  >
                    {item.availableQty} left
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#111827] mb-1.5">
              Loan Duration
            </label>
            <select
              value={loanDays}
              onChange={(e) => setLoanDays(e.target.value)}
              className="w-full px-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] focus:outline-none focus:border-[#1B4332] cursor-pointer"
            >
              <option value={3}>3 Days</option>
              <option value={7}>7 Days</option>
              <option value={14}>14 Days</option>
            </select>
          </div>

          <div className="pt-3 border-t border-[#E2E8E5] flex items-center justify-end">
            <button
              type="submit"
              disabled={!selectedGearId}
              className="px-6 py-2.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white text-sm font-semibold transition-colors disabled:opacity-40"
            >
              Confirm Checkout
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
