import React from 'react';

export default function StatusBadge({ status, size = 'sm' }) {
  const norm = (status || '').toLowerCase().replace(/\s+/g, '_');

  let style = 'bg-[#F6F8F7] text-[#6B7280] border-[#E2E8E5]';
  let dotColor = 'bg-[#6B7280]';
  let label = status || 'Unknown';

  switch (norm) {
    case 'healthy':
    case 'operational':
    case 'available':
    case 'active':
    case 'working':
    case 'fixed':
    case 'resolved':
    case 'completed':
      style = 'bg-[#eef5f0] text-[#1B4332] border-[#d8e9de]';
      dotColor = 'bg-[#40916C]';
      if (norm === 'resolved' || norm === 'completed') label = 'Completed';
      else if (norm === 'active') label = 'Active';
      else if (norm === 'working' || norm === 'healthy' || norm === 'operational') label = 'Working';
      else if (norm === 'fixed') label = 'Fixed';
      else label = 'Available';
      break;
    case 'warning':
    case 'minor_issue':
    case 'in_progress':
    case 'servicing':
    case 'medium':
      style = 'bg-amber-50 text-amber-800 border-amber-200';
      dotColor = 'bg-amber-500';
      label =
        norm === 'in_progress' || norm === 'servicing'
          ? 'In Progress'
          : norm === 'medium'
          ? 'Medium'
          : 'Minor Issue';
      break;
    case 'faulty':
    case 'maintenance':
    case 'needs_repair':
    case 'critical':
    case 'high':
    case 'down':
    case 'overdue':
      style = 'bg-rose-50 text-rose-700 border-rose-200';
      dotColor = 'bg-rose-500';
      if (norm === 'needs_repair' || norm === 'faulty' || norm === 'maintenance') {
        label = 'Needs Repair';
      } else if (norm === 'overdue') {
        label = 'Overdue';
      } else {
        label = status;
      }
      break;
    case 'pending':
    case 'low':
      style = 'bg-rose-50 text-rose-700 border-rose-200';
      dotColor = 'bg-rose-400';
      label = norm === 'pending' ? 'Pending' : status;
      break;
    default:
      break;
  }

  const sizeClass = size === 'xs' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center space-x-1.5 font-semibold rounded-full border ${style} ${sizeClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
      <span>{label}</span>
    </span>
  );
}
