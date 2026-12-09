import React from 'react';
import { clsx } from 'clsx';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
  error?: string;
  /** Extra class names for the wrapper div */
  wrapperClassName?: string;
}

export function FormInput({
  label,
  icon,
  error,
  wrapperClassName,
  className,
  id,
  ...props
}: FormInputProps) {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={clsx('flex flex-col gap-1.5', wrapperClassName)}>
      <label
        htmlFor={inputId}
        className="text-xs font-semibold text-slate-300"
      >
        {label}
      </label>
      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            {icon}
          </div>
        )}
        <input
          id={inputId}
          className={clsx(
            'w-full py-2.5 text-sm rounded-xl border transition',
            'bg-slate-950/70 text-white placeholder-slate-500',
            'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
            icon ? 'pl-9 pr-3' : 'px-3',
            error
              ? 'border-rose-500/60 focus:ring-rose-500'
              : 'border-slate-800',
            className
          )}
          {...props}
        />
      </div>
      {error && (
        <p className="text-[11px] text-rose-400 font-medium">{error}</p>
      )}
    </div>
  );
}

