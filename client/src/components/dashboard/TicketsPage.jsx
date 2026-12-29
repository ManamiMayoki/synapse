import React, { useState } from 'react';
import { useLabData } from '../../context/LabDataContext';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../common/StatusBadge';
import Modal from '../common/Modal';
import { Search, Plus, Send } from 'lucide-react';

export default function TicketsPage() {
  const { tickets, createTicket, updateTicketStatus, workstations } = useLabData();
  const { user, role } = useAuth();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [workstationId, setWorkstationId] = useState(
    () => workstations[0]?.pcId || workstations[0]?.id || 'Lab201-R01-C01-P1'
  );
  const [category, setCategory] = useState('Hardware');
  const [priority, setPriority] = useState('medium');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const filteredTickets = tickets.filter((t) => {
    const matchesSearch =
      (t.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (t.description || '').toLowerCase().includes(search.toLowerCase()) ||
      (t.workstationId || '').toLowerCase().includes(search.toLowerCase()) ||
      (t.id || '').toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    createTicket({
      workstationId,
      category,
      priority,
      title,
      description,
      reporter: user?.name || 'Member',
    });

    setModalOpen(false);
    setTitle('');
    setDescription('');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#111827] tracking-tight">
            Tickets Queue
          </h2>
          <p className="text-sm text-[#6B7280]">
            Track workstation maintenance requests across department labs
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white font-semibold text-sm flex items-center space-x-1.5 transition-colors shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Ticket</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-4 top-3" />
          <input
            type="text"
            placeholder="Search tickets by ID, workstation, or summary..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1B4332]"
          />
        </div>

        <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto pb-1">
          {[
            { id: 'All', label: 'All' },
            { id: 'pending', label: 'Pending' },
            { id: 'in_progress', label: 'In Progress' },
            { id: 'resolved', label: 'Completed' },
          ].map((s) => (
            <button
              key={s.id}
              onClick={() => setStatusFilter(s.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === s.id
                  ? 'bg-[#1B4332] text-white'
                  : 'bg-white text-[#6B7280] hover:text-[#111827] border border-[#E2E8E5]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tickets List */}
      <div className="space-y-3">
        {filteredTickets.length === 0 ? (
          <div className="text-center py-12 rounded-[20px] bg-white border border-[#E2E8E5]">
            <p className="text-base font-semibold text-[#111827]">No tickets found</p>
            <p className="text-sm text-[#6B7280] mt-1">Try adjusting search or status filters</p>
          </div>
        ) : (
          filteredTickets.map((t) => (
            <div
              key={t.id}
              className="rounded-[20px] bg-white border border-[#E2E8E5] shadow-card p-5 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center space-x-2.5">
                  <span className="font-mono text-xs font-bold text-[#1B4332] bg-[#eef5f0] px-3 py-1 rounded-full border border-[#d8e9de]">
                    {t.workstationId}
                  </span>
                  <span className="font-mono text-xs text-[#6B7280]">{t.id}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F6F8F7] text-[#6B7280] text-xs font-medium border border-[#E2E8E5]">
                    {t.category}
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <StatusBadge status={t.priority} size="xs" />
                  <StatusBadge status={t.status} size="xs" />
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-[#111827]">{t.title}</h3>
                <p className="text-sm text-[#6B7280] mt-1 leading-relaxed">{t.description}</p>
              </div>

              {t.notes && (
                <div className="p-3 rounded-2xl bg-[#eef5f0] border border-[#d8e9de] text-xs text-[#1B4332]">
                  <strong>Note:</strong> {t.notes}
                </div>
              )}

              <div className="pt-2 border-t border-[#E2E8E5] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280]">
                <div className="flex items-center space-x-4">
                  <span>Reporter: <strong className="text-[#111827]">{t.reporter}</strong></span>
                  <span>Assigned: <strong className="text-[#111827]">{t.assignedTo}</strong></span>
                </div>

                {(role === 'staff' || role === 'admin') && t.status !== 'resolved' && (
                  <div className="flex items-center space-x-2">
                    {t.status === 'pending' && (
                      <button
                        onClick={() => updateTicketStatus(t.id, 'in_progress')}
                        className="px-3.5 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold"
                      >
                        Start Service
                      </button>
                    )}
                    <button
                      onClick={() => updateTicketStatus(t.id, 'resolved', 'Resolved by technician.')}
                      className="px-3.5 py-1.5 rounded-full bg-[#eef5f0] hover:bg-[#d8e9de] text-[#1B4332] border border-[#b7d4c2] text-xs font-semibold"
                    >
                      Mark Completed
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* New Incident Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Report Workstation Issue"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-[#111827] mb-1.5">
                Workstation
              </label>
              <select
                value={workstationId}
                onChange={(e) => setWorkstationId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] focus:outline-none focus:border-[#1B4332] font-mono"
              >
                {workstations.map((ws) => (
                  <option key={ws.pcId || ws.id} value={ws.pcId || ws.id}>
                    {ws.pcId || ws.id}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#111827] mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] focus:outline-none focus:border-[#1B4332]"
              >
                <option value="Hardware">Hardware</option>
                <option value="Software">Software</option>
                <option value="Network">Network</option>
                <option value="Peripheral">Peripheral</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#111827] mb-1.5">
              Priority
            </label>
            <div className="grid grid-cols-4 gap-2">
              {['low', 'medium', 'high', 'critical'].map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setPriority(p)}
                  className={`py-2 text-xs font-semibold rounded-full border uppercase tracking-wider transition-colors ${
                    priority === p
                      ? 'bg-[#1B4332] text-white border-[#1B4332]'
                      : 'bg-white text-[#6B7280] border-[#E2E8E5] hover:border-forest-300'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#111827] mb-1.5">
              Summary
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Display cable loose"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] focus:outline-none focus:border-[#1B4332]"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#111827] mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              placeholder="Describe the issue..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-white border border-[#E2E8E5] text-sm text-[#111827] focus:outline-none focus:border-[#1B4332] resize-none"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white text-sm font-semibold flex items-center space-x-1.5"
            >
              <Send className="w-4 h-4" />
              <span>Submit Ticket</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
