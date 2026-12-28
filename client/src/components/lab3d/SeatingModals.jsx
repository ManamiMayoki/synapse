import React, { useState } from 'react';
import Modal from '../common/Modal';
import { useLabData } from '../../context/LabDataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  Users,
  Sparkles,
  AlertTriangle,
  ShieldAlert,
  Shuffle,
  RotateCcw,
  ArrowRight,
} from 'lucide-react';

// Modal 1: Student Seating Claim (Semester First-Day Logic)
export function ClaimSeatModal({ isOpen, onClose, defaultPcId }) {
  const { workstations, claimSeat, activeRoom } = useLabData();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [selectedPcId, setSelectedPcId] = useState(defaultPcId || workstations[0]?.pcId || '');
  const [studentId, setStudentId] = useState(user?.studentId || '364');
  const [batch, setBatch] = useState(user?.batch || '32');
  const [studentName, setStudentName] = useState(user?.name || '');
  const [submitting, setSubmitting] = useState(false);

  const formattedTag = studentId.trim() && batch.trim() ? `${studentId.trim()}-${batch.trim()}` : '';
  const selectedPc = workstations.find((w) => w.pcId === selectedPcId);
  const isPcBroken = selectedPc?.status === 'Needs Repair';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formattedTag) {
      addToast('Please enter both Student ID and Batch (e.g. 364-32)', 'warning', 'Missing Tag');
      return;
    }

    if (isPcBroken) {
      addToast('Cannot claim a PC marked Needs Repair. Please choose a Working PC.', 'error', 'Invalid PC');
      return;
    }

    setSubmitting(true);
    const res = await claimSeat({
      pcId: selectedPcId,
      tag: formattedTag,
      studentId: studentId.trim(),
      batch: batch.trim(),
      studentName: studentName || user?.name || `Student ${studentId}`,
    });

    setSubmitting(false);
    if (res.success) {
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Semester Day-One Seating Claim"
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="p-3.5 rounded-2xl bg-[#eef5f0] border border-[#d8e9de] space-y-1">
          <p className="font-bold text-[#1B4332] flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#40916C]" />
            <span>Semester First-Day Seating Allocation</span>
          </p>
          <p className="text-[11px] text-[#111827] leading-relaxed">
            Tag is formatted as <strong className="font-mono text-[#1B4332]">[Student ID]-[Batch]</strong> (e.g.{' '}
            <span className="font-mono bg-white px-1.5 py-0.5 rounded border border-[#E2E8E5]">364-32</span>).
          </p>
        </div>

        <div>
          <label className="block font-semibold uppercase tracking-wider text-[#6B7280] mb-1.5">
            Select Workstation in {activeRoom?.roomCode}
          </label>
          <select
            value={selectedPcId}
            onChange={(e) => setSelectedPcId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-[#111827] font-mono focus:outline-none focus:border-[#1B4332] cursor-pointer"
          >
            {workstations.map((w) => (
              <option key={w.pcId} value={w.pcId}>
                {w.pcId} ({w.displayId}) • {w.status} {w.allocatedTo?.tag ? `• Claimed [${w.allocatedTo.tag}]` : '• Unallocated'}
              </option>
            ))}
          </select>
        </div>

        {isPcBroken && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>
              <strong>Warning:</strong> {selectedPcId} is marked Needs Repair. Choose a Working PC.
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold uppercase tracking-wider text-[#6B7280] mb-1.5">
              Student ID
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 364"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-[#111827] font-mono focus:outline-none focus:border-[#1B4332]"
            />
          </div>

          <div>
            <label className="block font-semibold uppercase tracking-wider text-[#6B7280] mb-1.5">
              Batch Number
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 32"
              value={batch}
              onChange={(e) => setBatch(e.target.value)}
              className="w-full px-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-[#111827] font-mono focus:outline-none focus:border-[#1B4332]"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold uppercase tracking-wider text-[#6B7280] mb-1.5">
            Generated Seating Tag
          </label>
          <div className="p-3 rounded-2xl bg-[#F6F8F7] border border-[#E2E8E5] flex items-center justify-between">
            <span className="font-mono text-base font-bold text-[#1B4332]">
              {formattedTag || 'Enter ID & Batch above'}
            </span>
            <span className="text-[10px] text-[#6B7280] font-mono">SEAT TAG</span>
          </div>
        </div>

        <div>
          <label className="block font-semibold uppercase tracking-wider text-[#6B7280] mb-1.5">
            Student Name
          </label>
          <input
            type="text"
            placeholder="Full name"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-full bg-white border border-[#E2E8E5] text-[#111827] focus:outline-none focus:border-[#1B4332]"
          />
        </div>

        <div className="pt-3 border-t border-[#E2E8E5] flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full bg-[#F6F8F7] hover:bg-[#E2E8E5] text-[#6B7280] text-xs font-semibold"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting || !formattedTag || isPcBroken}
            className="px-5 py-2.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white font-semibold text-xs disabled:opacity-40 transition-colors flex items-center space-x-2"
          >
            <span>{submitting ? 'Claiming Seat...' : 'Confirm Claim'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </Modal>
  );
}

// Modal 2: Teacher Exam Override
export function TeacherExamModal({ isOpen, onClose }) {
  const {
    activeRoom,
    activeRoomId,
    workstations,
    teacherRandomReallocate,
    teacherManualAllocate,
    resetAllocations,
  } = useLabData();

  const [tab, setTab] = useState('random');
  const [submitting, setSubmitting] = useState(false);
  const [manualPcId, setManualPcId] = useState(workstations[0]?.pcId || '');
  const [manualTag, setManualTag] = useState('');
  const [manualName, setManualName] = useState('');

  const workingPcsCount = workstations.filter((w) => w.status === 'Working' || w.status === 'Fixed').length;
  const brokenPcsCount = workstations.filter((w) => w.status === 'Needs Repair').length;
  const seatedStudentsCount = workstations.filter((w) => w.allocatedTo?.tag).length;

  const handleRandomReallocate = async () => {
    setSubmitting(true);
    const res = await teacherRandomReallocate(activeRoomId);
    setSubmitting(false);
    if (res?.success) onClose();
  };

  const handleManualAllocate = async (e) => {
    e.preventDefault();
    if (!manualTag || !manualPcId) return;

    setSubmitting(true);
    const res = await teacherManualAllocate({
      pcId: manualPcId,
      tag: manualTag,
      studentName: manualName,
    });
    setSubmitting(false);
    if (res?.success) {
      setManualTag('');
      setManualName('');
      onClose();
    }
  };

  const handleReset = async () => {
    if (!window.confirm(`Reset all seating allocations in ${activeRoom?.roomCode}?`)) {
      return;
    }
    setSubmitting(true);
    const res = await resetAllocations(activeRoomId);
    setSubmitting(false);
    if (res?.success) onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Exam Seating Override"
      maxWidth="max-w-xl"
    >
      <div className="space-y-5 text-xs">
        <div className="p-3.5 rounded-2xl bg-[#eef5f0] border border-[#d8e9de] space-y-1.5">
          <div className="flex items-center space-x-2 text-[#1B4332] font-bold uppercase tracking-wider text-[11px]">
            <ShieldAlert className="w-4 h-4" />
            <span>Exam Seating Controls • {activeRoom?.roomCode}</span>
          </div>
          <p className="text-[#111827] leading-relaxed text-[11px]">
            Reallocations automatically skip workstations marked <strong>Needs Repair</strong> and seat examinees at verified <strong>Working PCs</strong>.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center font-mono">
          <div className="p-3 rounded-2xl bg-[#F6F8F7] border border-[#E2E8E5]">
            <p className="text-[#40916C] font-bold text-base">{workingPcsCount}</p>
            <p className="text-[10px] text-[#6B7280]">Working PCs</p>
          </div>
          <div className="p-3 rounded-2xl bg-[#F6F8F7] border border-[#E2E8E5]">
            <p className="text-rose-600 font-bold text-base">{brokenPcsCount}</p>
            <p className="text-[10px] text-[#6B7280]">Needs Repair</p>
          </div>
          <div className="p-3 rounded-2xl bg-[#F6F8F7] border border-[#E2E8E5]">
            <p className="text-[#1B4332] font-bold text-base">{seatedStudentsCount}</p>
            <p className="text-[10px] text-[#6B7280]">Seated</p>
          </div>
        </div>

        <div className="flex items-center space-x-2 border-b border-[#E2E8E5] pb-2">
          <button
            onClick={() => setTab('random')}
            className={`px-3.5 py-1.5 rounded-full font-semibold flex items-center space-x-1.5 transition-colors ${
              tab === 'random'
                ? 'bg-[#1B4332] text-white'
                : 'text-[#6B7280] hover:text-[#111827]'
            }`}
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Random Shuffle</span>
          </button>

          <button
            onClick={() => setTab('manual')}
            className={`px-3.5 py-1.5 rounded-full font-semibold flex items-center space-x-1.5 transition-colors ${
              tab === 'manual'
                ? 'bg-[#1B4332] text-white'
                : 'text-[#6B7280] hover:text-[#111827]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Manual Assign</span>
          </button>

          <button
            onClick={() => setTab('reset')}
            className={`px-3.5 py-1.5 rounded-full font-semibold flex items-center space-x-1.5 transition-colors ${
              tab === 'reset'
                ? 'bg-rose-600 text-white'
                : 'text-[#6B7280] hover:text-[#111827]'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Room</span>
          </button>
        </div>

        {tab === 'random' && (
          <div className="space-y-4">
            <p className="text-[#6B7280] leading-relaxed text-xs">
              Randomly distribute seated examinees exclusively across verified Working PCs.
            </p>
            <button
              onClick={handleRandomReallocate}
              disabled={submitting || workingPcsCount === 0}
              className="w-full py-3 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white font-semibold text-xs flex items-center justify-center space-x-2 disabled:opacity-40 transition-colors"
            >
              <Shuffle className="w-4 h-4" />
              <span>{submitting ? 'Shuffling...' : 'Run Random Exam Shuffle'}</span>
            </button>
          </div>
        )}

        {tab === 'manual' && (
          <form onSubmit={handleManualAllocate} className="space-y-3">
            <div>
              <label className="block font-semibold text-[#111827] mb-1">
                Workstation
              </label>
              <select
                value={manualPcId}
                onChange={(e) => setManualPcId(e.target.value)}
                className="w-full px-4 py-2 rounded-full bg-white border border-[#E2E8E5] text-[#111827] font-mono focus:outline-none focus:border-[#1B4332]"
              >
                {workstations.map((w) => (
                  <option key={w.pcId} value={w.pcId}>
                    {w.pcId} ({w.displayId}) • {w.status} {w.allocatedTo?.tag ? `• [${w.allocatedTo.tag}]` : '• Open'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#111827] mb-1">
                Student Tag [ID]-[Batch]
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 364-32"
                value={manualTag}
                onChange={(e) => setManualTag(e.target.value)}
                className="w-full px-4 py-2 rounded-full bg-white border border-[#E2E8E5] text-[#111827] font-mono focus:outline-none focus:border-[#1B4332]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#111827] mb-1">
                Student Name (Optional)
              </label>
              <input
                type="text"
                placeholder="Student name"
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                className="w-full px-4 py-2 rounded-full bg-white border border-[#E2E8E5] text-[#111827] focus:outline-none focus:border-[#1B4332]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !manualTag}
              className="w-full py-2.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white font-semibold text-xs disabled:opacity-40 transition-colors"
            >
              {submitting ? 'Allocating...' : 'Assign Student'}
            </button>
          </form>
        )}

        {tab === 'reset' && (
          <div className="space-y-4">
            <p className="text-[#6B7280] text-xs leading-relaxed">
              Clear all seating allocations in <strong>{activeRoom?.roomCode}</strong>.
            </p>
            <button
              onClick={handleReset}
              disabled={submitting}
              className="w-full py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition-colors"
            >
              {submitting ? 'Resetting...' : 'Reset Room Seating'}
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
