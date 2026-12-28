import React from 'react';

/**
 * Semi-circle arc gauge showing Completed / In Progress / Pending breakdown.
 */
export default function ProgressGaugeCard({
  title = 'Ticket Progress',
  percentage = 0,
  subtitle = 'Resolved',
  completed = 0,
  inProgress = 0,
  pending = 0,
}) {
  const total = Math.max(1, completed + inProgress + pending);
  const completedFrac = completed / total;
  const inProgressFrac = inProgress / total;

  // Semi-circle path length for radius 80: pi * 80 ≈ 251.33
  const radius = 80;
  const arcLength = Math.PI * radius;
  const completedDash = arcLength * completedFrac;
  const inProgressDash = arcLength * inProgressFrac;

  return (
    <div className="rounded-[20px] bg-white border border-[#E2E8E5] shadow-card p-6 flex flex-col justify-between">
      <h3 className="text-base font-bold text-[#111827] tracking-tight">
        {title}
      </h3>

      <div className="relative flex flex-col items-center justify-center my-2">
        <svg viewBox="0 0 220 125" className="w-full max-w-[230px] overflow-visible">
          <defs>
            <pattern
              id="pendingGaugeStripes"
              width="7"
              height="7"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <rect width="7" height="7" fill="#F3F5F4" />
              <line x1="0" y1="0" x2="0" y2="7" stroke="#CBD5D0" strokeWidth="3" />
            </pattern>
          </defs>

          {/* Pending background track */}
          <path
            d="M 30 110 A 80 80 0 0 1 190 110"
            fill="none"
            stroke="url(#pendingGaugeStripes)"
            strokeWidth="22"
            strokeLinecap="round"
          />

          {/* In Progress segment (deep forest green) */}
          {inProgressDash > 0 && (
            <path
              d="M 30 110 A 80 80 0 0 1 190 110"
              fill="none"
              stroke="#1B4332"
              strokeWidth="22"
              strokeLinecap="round"
              strokeDasharray={`${completedDash + inProgressDash} ${arcLength}`}
            />
          )}

          {/* Completed segment (medium sage green) */}
          {completedDash > 0 && (
            <path
              d="M 30 110 A 80 80 0 0 1 190 110"
              fill="none"
              stroke="#40916C"
              strokeWidth="22"
              strokeLinecap="round"
              strokeDasharray={`${completedDash} ${arcLength}`}
            />
          )}
        </svg>

        <div className="absolute bottom-2 text-center">
          <p className="text-3xl sm:text-4xl font-bold text-[#111827] tracking-tight">
            {percentage}%
          </p>
          <p className="text-xs font-medium text-[#6B7280] mt-0.5">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 pt-3 text-xs text-[#6B7280]">
        <span className="flex items-center space-x-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#40916C]" />
          <span>Completed</span>
        </span>
        <span className="flex items-center space-x-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#1B4332]" />
          <span>In Progress</span>
        </span>
        <span className="flex items-center space-x-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-diagonal-stripes border border-[#CBD5D0]" />
          <span>Pending</span>
        </span>
      </div>
    </div>
  );
}
