import React, { useState } from 'react';

/**
 * Rounded vertical pill bar chart matching the clean botanical analytics widget.
 * Supports solid dark green (#1B4332), medium sage (#40916C / #52B788),
 * and diagonal-striped light gray bars for pending/inactive days.
 */
export default function AnalyticsBarChart({
  title = 'Lab Analytics',
  bars = [],
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const defaultBars =
    bars.length > 0
      ? bars
      : [
          { label: 'S', value: 78, variant: 'striped', detail: 'Weekend maintenance window' },
          { label: 'M', value: 82, variant: 'sage', detail: '82% active labs' },
          { label: 'T', value: 74, variant: 'emerald', highlight: '74%', detail: '74% utilization' },
          { label: 'W', value: 94, variant: 'dark', detail: '94% peak occupancy' },
          { label: 'T', value: 86, variant: 'striped', detail: 'Scheduled checks' },
          { label: 'F', value: 72, variant: 'striped', detail: 'Pending inspection' },
          { label: 'S', value: 80, variant: 'striped', detail: 'Standby' },
        ];

  return (
    <div className="rounded-[20px] bg-white border border-[#E2E8E5] shadow-card p-6 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-base font-bold text-[#111827] tracking-tight">
          {title}
        </h3>
        <span className="text-xs font-medium text-[#6B7280]">Weekly</span>
      </div>

      <div className="grid grid-cols-7 gap-3 items-end h-44 pt-6">
        {defaultBars.map((bar, idx) => {
          const isHovered = hoveredIdx === idx;
          let barStyle = 'bg-diagonal-stripes border border-[#E2E8E5]';
          if (bar.variant === 'dark') barStyle = 'bg-[#1B4332]';
          else if (bar.variant === 'sage') barStyle = 'bg-[#2D6A4F]';
          else if (bar.variant === 'emerald') barStyle = 'bg-[#52B788]';

          return (
            <div
              key={`${bar.label}-${idx}`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="flex flex-col items-center justify-end h-full group relative"
            >
              {(bar.highlight || isHovered) && (
                <div className="mb-1.5 px-2 py-0.5 rounded-full bg-[#eef5f0] border border-[#d8e9de] text-[10px] font-bold text-[#1B4332] whitespace-nowrap shadow-xs">
                  {bar.highlight || `${bar.value}%`}
                </div>
              )}

              <div className="w-full max-w-[38px] flex-1 flex items-end justify-center">
                <div
                  className={`w-full rounded-full transition-all duration-300 ${barStyle} ${
                    isHovered ? 'opacity-90 scale-[1.03]' : ''
                  }`}
                  style={{ height: `${Math.max(24, Math.min(100, bar.value))}%` }}
                  title={bar.detail || `${bar.label}: ${bar.value}%`}
                />
              </div>

              <span className="mt-2.5 text-xs font-medium text-[#6B7280]">
                {bar.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
