import React from 'react';
import { clsx } from 'clsx';

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  accent?: string; // tailwind color class e.g. 'bg-primary-100 text-primary-600'
  badge?: string;
}

export function FeatureCard({ icon, title, description, accent, badge }: FeatureCardProps) {
  return (
    <div className="group relative flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      {badge && (
        <span className="absolute top-4 right-4 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-100 rounded-full px-2 py-0.5">
          {badge}
        </span>
      )}
      <div
        className={clsx(
          'flex h-11 w-11 items-center justify-center rounded-xl text-xl',
          accent ?? 'bg-primary-50 text-primary-600'
        )}
      >
        {icon}
      </div>
      <div>
        <h3 className="text-sm font-bold text-slate-800 mb-1">{title}</h3>
        <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
