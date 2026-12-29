import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export default function StatCard({
  title,
  value,
  change,
  changeType = 'positive',
  subtitle,
  variant = 'default',
  onClick,
}) {
  const isPrimary = variant === 'primary';

  let badgeClasses = 'bg-[#eef5f0] text-[#1B4332] border-[#d8e9de]';
  if (isPrimary) {
    badgeClasses = 'bg-white/15 text-white border-white/20';
  } else if (changeType === 'negative') {
    badgeClasses = 'bg-rose-50 text-rose-700 border-rose-200';
  } else if (changeType === 'warning') {
    badgeClasses = 'bg-amber-50 text-amber-800 border-amber-200';
  } else if (changeType === 'neutral') {
    badgeClasses = 'bg-[#F6F8F7] text-[#6B7280] border-[#E2E8E5]';
  }

  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden rounded-[20px] p-5 transition-all duration-200 ${
        onClick ? 'cursor-pointer' : ''
      } ${
        isPrimary
          ? 'bg-gradient-to-br from-[#1B4332] to-[#2D4A3E] text-white shadow-sm hover:shadow-md'
          : 'bg-white border border-[#E2E8E5] text-[#111827] shadow-card hover:shadow-card-hover'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <p
          className={`text-sm font-medium ${
            isPrimary ? 'text-white/90' : 'text-[#111827]'
          }`}
        >
          {title}
        </p>

        <span
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
            onClick ? 'group-hover:scale-105' : ''
          } ${
            isPrimary
              ? 'bg-white text-[#111827]'
              : 'bg-white border border-[#E2E8E5] text-[#111827]'
          }`}
        >
          <ArrowUpRight className="w-4 h-4" />
        </span>
      </div>

      <h3
        className={`text-3xl sm:text-4xl font-bold tracking-tight mt-2 ${
          isPrimary ? 'text-white' : 'text-[#111827]'
        }`}
      >
        {value}
      </h3>

      {(change || subtitle) && (
        <div className="mt-4 flex items-center gap-2 text-xs">
          {change && (
            <span className={`px-2 py-0.5 rounded-full border font-semibold ${badgeClasses}`}>
              {change}
            </span>
          )}
          {subtitle && (
            <span className={isPrimary ? 'text-white/80' : 'text-[#6B7280]'}>
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
