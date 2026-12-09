import React from 'react';
import { clsx } from 'clsx';

interface StatCardProps {
  value: string;
  label: string;
  sub?: string;
  color?: string; // tailwind text color class e.g. 'text-primary-600'
}

export function StatCard({ value, label, sub, color }: StatCardProps) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <span className={clsx('text-4xl font-extrabold tracking-tight', color ?? 'text-primary-600')}>
        {value}
      </span>
      <span className="text-sm font-semibold text-slate-700">{label}</span>
      {sub && <span className="text-xs text-slate-400">{sub}</span>}
    </div>
  );
}
