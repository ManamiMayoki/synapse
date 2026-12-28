import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { useLabData } from '../../context/LabDataContext';
import { useToast } from '../../context/ToastContext';
import StatCard from '../common/StatCard';
import StatusBadge from '../common/StatusBadge';
import Modal from '../common/Modal';
import AnalyticsBarChart from './AnalyticsBarChart';
import ProgressGaugeCard from './ProgressGaugeCard';
import {
  QrCode,
  Scan,
  Plus,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

export default function StaffDashboard() {
  const {
    tickets,
    updateTicketStatus,
    inventory,
    addInventoryItem,
    checkouts,
    checkoutItem,
    returnItem,
    workstations,
  } = useLabData();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'triage' | 'inventory' | 'checkouts'

  const [selectedTicketForNotes, setSelectedTicketForNotes] = useState(null);
  const [technicianNotes, setTechnicianNotes] = useState('');

  const [addInventoryModalOpen, setAddInventoryModalOpen] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('Microcontroller');
  const [newItemQty, setNewItemQty] = useState(10);
  const [newItemLocation, setNewItemLocation] = useState('Cabinet A - Shelf 3');
  const [newItemSpecs, setNewItemSpecs] = useState('');

  const [qrModalItem, setQrModalItem] = useState(null);
  const [scannerModalOpen, setScannerModalOpen] = useState(false);
  const [scanStudentId, setScanStudentId] = useState('CSE-2022-042');
  const [scanItemId, setScanItemId] = useState('');

  const pendingTickets = tickets.filter((t) => t.status === 'pending');
  const inProgressTickets = tickets.filter((t) => t.status === 'in_progress');
  const resolvedTickets = tickets.filter((t) => t.status === 'resolved');
  const activeLoans = checkouts.filter((c) => c.status === 'active');

  const workingStations = workstations.filter(
    (w) => w.status === 'healthy' || w.status === 'Working' || w.status === 'Fixed'
  ).length;
  const resolutionPct = tickets.length
    ? Math.round((resolvedTickets.length / tickets.length) * 100)
    : 100;

  const handleStatusChange = (ticketId, nextStatus) => {
    updateTicketStatus(ticketId, nextStatus);
  };

  const handleSaveNotes = (e) => {
    e.preventDefault();
    if (!selectedTicketForNotes) return;
    updateTicketStatus(selectedTicketForNotes.id, selectedTicketForNotes.status, technicianNotes);
    setSelectedTicketForNotes(null);
    setTechnicianNotes('');
  };

  const handleAddInventory = (e) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    addInventoryItem({
      name: newItemName,
      category: newItemCategory,
      totalQty: Number(newItemQty),
      location: newItemLocation,
      specs: newItemSpecs || 'Hardware Lab Asset',
    });

    setAddInventoryModalOpen(false);
    setNewItemName('');
    setNewItemSpecs('');
  };

  const handleSimulateScanCheckout = (e) => {
    e.preventDefault();
    if (!scanItemId) {
      addToast('Please choose an item to simulate scanning.', 'warning');
      return;
    }

    const success = checkoutItem({
      itemId: scanItemId,
      studentId: scanStudentId,
      studentName: scanStudentId,
      days: 7,
    });

    if (success) {
      setScannerModalOpen(false);
      setScanItemId('');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-[#6B7280] mt-0.5">
            Triage maintenance tickets, lab inventory, and equipment loans.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setScannerModalOpen(true)}
            className="px-4 py-2.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-colors shadow-xs"
          >
            <Scan className="w-4 h-4" />
            <span>QR Checkout</span>
          </button>

          <button
            onClick={() => setAddInventoryModalOpen(true)}
            className="px-4 py-2.5 rounded-full bg-white hover:bg-[#F6F8F7] text-[#111827] border border-[#E2E8E5] text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-colors"
          >
            <Plus className="w-4 h-4 text-[#1B4332]" />
            <span>Add Asset</span>
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          variant="primary"
          title="Pending Triage"
          value={pendingTickets.length}
          change={pendingTickets.length > 0 ? 'Needs Review' : 'Clear'}
          subtitle={`${inProgressTickets.length} in progress`}
          onClick={() => setActiveTab('triage')}
        />

        <StatCard
          title="In Progress"
          value={inProgressTickets.length}
          change="Servicing"
          changeType="warning"
          subtitle="Active workstation repairs"
          onClick={() => setActiveTab('triage')}
        />

        <StatCard
          title="Active Loans"
          value={activeLoans.length}
          change="QR Tracked"
          changeType="neutral"
          subtitle="Checked out gear"
          onClick={() => setActiveTab('checkouts')}
        />

        <StatCard
          title="Stations Ready"
          value={workingStations}
          change={`${resolvedTickets.length} fixed`}
          changeType="positive"
          subtitle={`of ${workstations.length || 128} PCs`}
          onClick={() => navigate('/lab3d')}
        />
      </div>

      {/* Minimal Pill Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'triage', label: `Ticket Board (${tickets.length})` },
          { id: 'inventory', label: 'Inventory Stock' },
          { id: 'checkouts', label: 'Loan Ledger' },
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

      {/* TAB 0: Clean Analytics Overview */}
      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5">
              <AnalyticsBarChart title="Service Activity" />
            </div>

            <div className="lg:col-span-4">
              <ProgressGaugeCard
                title="Ticket Progress"
                percentage={resolutionPct}
                subtitle="Completed"
                completed={resolvedTickets.length}
                inProgress={inProgressTickets.length}
                pending={pendingTickets.length}
              />
            </div>

            <div className="lg:col-span-3 rounded-[20px] bg-white border border-[#E2E8E5] shadow-card p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-[#111827] mb-3">Quick Queue</h3>
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between py-1.5 border-b border-[#E2E8E5]">
                    <span className="text-[#6B7280]">Pending</span>
                    <span className="font-bold text-[#111827]">{pendingTickets.length}</span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-[#E2E8E5]">
                    <span className="text-[#6B7280]">In Progress</span>
                    <span className="font-bold text-[#111827]">{inProgressTickets.length}</span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-[#6B7280]">Completed</span>
                    <span className="font-bold text-[#40916C]">{resolvedTickets.length}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('triage')}
                className="mt-4 w-full py-2.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white text-xs font-semibold transition-colors"
              >
                Open Triage Board
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-[20px] bg-white border border-[#E2E8E5] shadow-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-[#111827]">Recent Tickets</h3>
                <button
                  onClick={() => setActiveTab('triage')}
                  className="px-3.5 py-1.5 rounded-full border border-[#E2E8E5] hover:bg-[#F6F8F7] text-xs font-semibold text-[#111827]"
                >
                  Open Board
                </button>
              </div>
              <div className="divide-y divide-[#E2E8E5]">
                {tickets.slice(0, 4).map((t) => (
                  <div key={t.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#111827] truncate">{t.title}</p>
                      <p className="text-xs text-[#6B7280] font-mono truncate">
                        {t.workstationId} • {t.reporter}
                      </p>
                    </div>
                    <StatusBadge status={t.status} size="xs" />
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-[20px] bg-white border border-[#E2E8E5] shadow-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-[#111827]">Active Loans</h3>
                <button
                  onClick={() => setActiveTab('checkouts')}
                  className="px-3.5 py-1.5 rounded-full border border-[#E2E8E5] hover:bg-[#F6F8F7] text-xs font-semibold text-[#111827]"
                >
                  View Ledger
                </button>
              </div>
              <div className="divide-y divide-[#E2E8E5]">
                {checkouts.slice(0, 4).map((chk) => (
                  <div key={chk.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#111827] truncate">{chk.itemName}</p>
                      <p className="text-xs text-[#6B7280] truncate">
                        {chk.studentName} • {chk.dueDate}
                      </p>
                    </div>
                    <StatusBadge status={chk.status} size="xs" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* TAB 1: Ticket Triage Board */}
      {activeTab === 'triage' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Pending */}
          <div className="rounded-[20px] bg-white border border-[#E2E8E5] shadow-card p-5 flex flex-col min-h-[460px]">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E2E8E5]">
              <h3 className="text-sm font-bold text-[#111827]">Pending</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">
                {pendingTickets.length}
              </span>
            </div>

            <div className="space-y-3 flex-1 overflow-y-auto">
              {pendingTickets.length === 0 ? (
                <p className="text-sm text-[#6B7280] text-center py-10">No pending reports</p>
              ) : (
                pendingTickets.map((t) => (
                  <div key={t.id} className="p-4 rounded-2xl bg-[#F6F8F7] border border-[#E2E8E5] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#1B4332]">{t.workstationId}</span>
                      <StatusBadge status={t.priority} size="xs" />
                    </div>
                    <h4 className="text-sm font-bold text-[#111827]">{t.title}</h4>
                    <p className="text-xs text-[#6B7280] line-clamp-2">{t.description}</p>
                    <div className="pt-2 border-t border-[#E2E8E5] flex items-center justify-between">
                      <span className="text-xs text-[#6B7280]">{t.reporter.split(' ')[0]}</span>
                      <button
                        onClick={() => handleStatusChange(t.id, 'in_progress')}
                        className="px-3 py-1.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white text-xs font-semibold flex items-center space-x-1"
                      >
                        <span>Start</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* In Progress */}
          <div className="rounded-[20px] bg-white border border-[#E2E8E5] shadow-card p-5 flex flex-col min-h-[460px]">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E2E8E5]">
              <h3 className="text-sm font-bold text-[#111827]">In Progress</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">
                {inProgressTickets.length}
              </span>
            </div>

            <div className="space-y-3 flex-1 overflow-y-auto">
              {inProgressTickets.length === 0 ? (
                <p className="text-sm text-[#6B7280] text-center py-10">No active tasks</p>
              ) : (
                inProgressTickets.map((t) => (
                  <div key={t.id} className="p-4 rounded-2xl bg-[#F6F8F7] border border-[#E2E8E5] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#1B4332]">{t.workstationId}</span>
                      <StatusBadge status={t.priority} size="xs" />
                    </div>
                    <h4 className="text-sm font-bold text-[#111827]">{t.title}</h4>
                    <p className="text-xs text-[#6B7280] line-clamp-2">{t.description}</p>
                    {t.notes && (
                      <p className="text-xs text-[#1B4332] bg-[#eef5f0] p-2.5 rounded-xl border border-[#d8e9de]">
                        {t.notes}
                      </p>
                    )}
                    <div className="pt-2 border-t border-[#E2E8E5] flex items-center justify-between">
                      <button
                        onClick={() => {
                          setSelectedTicketForNotes(t);
                          setTechnicianNotes(t.notes || '');
                        }}
                        className="text-xs text-[#6B7280] hover:text-[#111827] font-semibold"
                      >
                        Add Notes
                      </button>
                      <button
                        onClick={() => handleStatusChange(t.id, 'resolved')}
                        className="px-3 py-1.5 rounded-full bg-[#40916C] hover:bg-[#1B4332] text-white text-xs font-semibold flex items-center space-x-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Complete</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Completed */}
          <div className="rounded-[20px] bg-white border border-[#E2E8E5] shadow-card p-5 flex flex-col min-h-[460px]">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E2E8E5]">
              <h3 className="text-sm font-bold text-[#111827]">Completed</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-[#eef5f0] text-[#1B4332] border border-[#d8e9de] text-xs font-bold">
                {resolvedTickets.length}
              </span>
            </div>

            <div className="space-y-3 flex-1 overflow-y-auto">
              {resolvedTickets.length === 0 ? (
                <p className="text-sm text-[#6B7280] text-center py-10">No completed tickets</p>
              ) : (
                resolvedTickets.map((t) => (
                  <div key={t.id} className="p-4 rounded-2xl bg-[#F6F8F7] border border-[#E2E8E5] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-[#6B7280]">{t.workstationId}</span>
                      <StatusBadge status="resolved" size="xs" />
                    </div>
                    <h4 className="text-sm font-semibold text-[#111827]">{t.title}</h4>
                    {t.notes && (
                      <p className="text-xs text-[#1B4332] bg-[#eef5f0] p-2 rounded-xl border border-[#d8e9de]">
                        {t.notes}
                      </p>
                    )}
                    <div className="pt-2 border-t border-[#E2E8E5] flex items-center justify-between text-xs text-[#6B7280]">
                      <span>{t.id}</span>
                      <button
                        onClick={() => handleStatusChange(t.id, 'in_progress')}
                        className="text-[#1B4332] font-semibold hover:underline"
                      >
                        Reopen
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Physical Inventory */}
      {activeTab === 'inventory' && (
        <div className="rounded-[20px] bg-white border border-[#E2E8E5] shadow-card overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E8E5] flex items-center justify-between">
            <h3 className="text-base font-bold text-[#111827]">Hardware Stock</h3>
            <button
              onClick={() => setAddInventoryModalOpen(true)}
              className="px-4 py-2 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white text-xs font-semibold flex items-center space-x-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Stock</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-[#111827]">
              <thead className="bg-[#F6F8F7] border-b border-[#E2E8E5] text-[#6B7280] uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-6 py-3 font-semibold">Item</th>
                  <th className="px-6 py-3 font-semibold">Category</th>
                  <th className="px-6 py-3 font-semibold">Stock</th>
                  <th className="px-6 py-3 font-semibold">Location</th>
                  <th className="px-6 py-3 font-semibold text-right">QR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8E5]">
                {inventory.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F6F8F7]/60">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#111827]">{item.name}</p>
                      <p className="font-mono text-xs text-[#1B4332]">{item.sku}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F6F8F7] border border-[#E2E8E5] text-xs font-medium text-[#6B7280]">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs font-bold text-[#1B4332]">
                      {item.availableQty} / {item.totalQty}
                    </td>
                    <td className="px-6 py-4 text-xs text-[#6B7280]">{item.location}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setQrModalItem(item)}
                        className="px-3 py-1.5 rounded-full bg-[#F6F8F7] hover:bg-[#eef5f0] border border-[#E2E8E5] text-xs font-semibold text-[#111827] inline-flex items-center space-x-1"
                      >
                        <QrCode className="w-3.5 h-3.5 text-[#1B4332]" />
                        <span>QR</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Loan Ledger */}
      {activeTab === 'checkouts' && (
        <div className="rounded-[20px] bg-white border border-[#E2E8E5] shadow-card overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E8E5] flex items-center justify-between">
            <h3 className="text-base font-bold text-[#111827]">Loan Ledger</h3>
            <button
              onClick={() => setScannerModalOpen(true)}
              className="px-4 py-2 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white text-xs font-semibold flex items-center space-x-1.5"
            >
              <Scan className="w-3.5 h-3.5" />
              <span>Scanner</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-[#111827]">
              <thead className="bg-[#F6F8F7] border-b border-[#E2E8E5] text-[#6B7280] uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-6 py-3 font-semibold">Borrower</th>
                  <th className="px-6 py-3 font-semibold">Equipment</th>
                  <th className="px-6 py-3 font-semibold">Due Date</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8E5]">
                {checkouts.map((chk) => (
                  <tr key={chk.id} className="hover:bg-[#F6F8F7]/60">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#111827]">{chk.studentName}</p>
                      <p className="font-mono text-xs text-[#6B7280]">{chk.studentId}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-[#111827]">{chk.itemName}</p>
                      <p className="font-mono text-xs text-[#1B4332]">{chk.sku}</p>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-[#6B7280]">{chk.dueDate}</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={chk.status} size="xs" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      {(chk.status === 'active' || chk.status === 'overdue') ? (
                        <button
                          onClick={() => returnItem(chk.id)}
                          className="px-3.5 py-1.5 rounded-full bg-[#eef5f0] hover:bg-[#d8e9de] text-[#1B4332] border border-[#b7d4c2] text-xs font-semibold"
                        >
                          Return
                        </button>
                      ) : (
                        <span className="text-xs text-[#6B7280]">Archived</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Technician Notes Modal */}
      <Modal
        isOpen={!!selectedTicketForNotes}
        onClose={() => setSelectedTicketForNotes(null)}
        title={`Notes — ${selectedTicketForNotes?.id}`}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSaveNotes} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-[#111827] mb-1.5">
              {selectedTicketForNotes?.workstationId}: {selectedTicketForNotes?.title}
            </label>
            <textarea
              rows={4}
              required
              placeholder="Diagnostic findings or fix performed..."
              value={technicianNotes}
              onChange={(e) => setTechnicianNotes(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-white border border-[#E2E8E5] text-sm text-[#111827] focus:outline-none focus:border-[#1B4332] resize-none"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white text-sm font-semibold"
            >
              Save Notes
            </button>
          </div>
        </form>
      </Modal>

      {/* QR Modal */}
      <Modal
        isOpen={!!qrModalItem}
        onClose={() => setQrModalItem(null)}
        title={`Asset QR — ${qrModalItem?.name}`}
        maxWidth="max-w-sm"
      >
        {qrModalItem && (
          <div className="flex flex-col items-center justify-center p-4 text-center space-y-4">
            <div className="p-4 bg-white rounded-2xl border border-[#E2E8E5] shadow-sm">
              <QRCodeSVG
                value={`SYNAPSE-ASSET:${qrModalItem.sku}:${qrModalItem.id}`}
                size={180}
                level="H"
                includeMargin={false}
              />
            </div>
            <div>
              <p className="font-mono text-xs font-bold text-[#1B4332]">{qrModalItem.sku}</p>
              <p className="text-base font-bold text-[#111827]">{qrModalItem.name}</p>
              <p className="text-xs text-[#6B7280] mt-1">{qrModalItem.location}</p>
            </div>
          </div>
        )}
      </Modal>

      {/* QR Scanner Modal */}
      <Modal
        isOpen={scannerModalOpen}
        onClose={() => setScannerModalOpen(false)}
        title="QR Asset Checkout"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSimulateScanCheckout} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-[#111827] mb-1.5">
              Student ID
            </label>
            <input
              type="text"
              value={scanStudentId}
              onChange={(e) => setScanStudentId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] focus:outline-none focus:border-[#1B4332] font-mono"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#111827] mb-1.5">
              Equipment Item
            </label>
            <select
              value={scanItemId}
              onChange={(e) => setScanItemId(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] focus:outline-none focus:border-[#1B4332] cursor-pointer"
            >
              <option value="">Select equipment...</option>
              {inventory.map((item) => (
                <option key={item.id} value={item.id} disabled={item.availableQty <= 0}>
                  {item.sku} — {item.name} ({item.availableQty} left)
                </option>
              ))}
            </select>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white text-sm font-semibold"
            >
              Confirm Checkout
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Inventory Modal */}
      <Modal
        isOpen={addInventoryModalOpen}
        onClose={() => setAddInventoryModalOpen(false)}
        title="Register Hardware Asset"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleAddInventory} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-[#111827] mb-1.5">
              Item Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. STM32 Nucleo-64 Board"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] focus:outline-none focus:border-[#1B4332]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-[#111827] mb-1.5">
                Category
              </label>
              <select
                value={newItemCategory}
                onChange={(e) => setNewItemCategory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] focus:outline-none focus:border-[#1B4332]"
              >
                <option value="Microcontroller">Microcontroller</option>
                <option value="SBC & Embedded">SBC & Embedded</option>
                <option value="Test & Measurement">Test & Measurement</option>
                <option value="IoT & Sensors">IoT & Sensors</option>
                <option value="Networking">Networking</option>
                <option value="Lab Tools">Lab Tools</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#111827] mb-1.5">
                Stock Qty
              </label>
              <input
                type="number"
                min="1"
                value={newItemQty}
                onChange={(e) => setNewItemQty(e.target.value)}
                className="w-full px-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] focus:outline-none focus:border-[#1B4332]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#111827] mb-1.5">
              Bin Location
            </label>
            <input
              type="text"
              placeholder="e.g. Cabinet B - Shelf 2"
              value={newItemLocation}
              onChange={(e) => setNewItemLocation(e.target.value)}
              className="w-full px-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] focus:outline-none focus:border-[#1B4332]"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white text-sm font-semibold"
            >
              Save Asset
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
