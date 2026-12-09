'use client';

import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import { ResponsiveCard } from '@/components/responsive';
import { useLanguage } from '@/hooks/useLanguage';
import {
  AuditLog,
  dayKey,
  isHighRisk,
  isSameDay,
} from '@/lib/audit';

interface DayStats {
  total: number;
  highRisk: number;
}

/** Max pixel height of the mini bar chart inside a day cell */
const BAR_MAX = 22;

/* ─── Header: month / year + navigation ──────────────────────── */
function CalendarHeader({
  month,
  year,
  onPrev,
  onNext,
  onToday,
}: {
  month: number;
  year: number;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}) {
  const { t } = useLanguage();
  const iconBtn =
    'rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800';

  return (
    <div className="flex items-center justify-between">
      <div>
        <h3 className="text-xl sm:text-2xl font-bold leading-none text-slate-900 dark:text-white">
          {t(`common.months.${month}`)}
        </h3>
        <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">{year}</p>
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={onToday}
          className="mr-1 rounded-lg border border-primary-200 bg-primary-50 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-primary-600 transition hover:bg-primary-100 dark:border-primary-800 dark:bg-primary-950/40 dark:text-primary-400 dark:hover:bg-primary-950/70"
        >
          {t('common.today')}
        </button>
        <button onClick={onPrev} className={iconBtn} aria-label={t('audit.calendar.prevMonth')}>
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button onClick={onNext} className={iconBtn} aria-label={t('audit.calendar.nextMonth')}>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

/* ─── Single day cell with stacked mini bar ──────────────────── */
function CalendarDayCell({
  day,
  stats,
  maxTotal,
  isToday,
  isSelected,
  onClick,
}: {
  day: number;
  stats?: DayStats;
  maxTotal: number;
  isToday: boolean;
  isSelected: boolean;
  onClick: () => void;
}) {
  const { t, formatNumber } = useLanguage();
  const total = stats?.total ?? 0;
  const highRisk = stats?.highRisk ?? 0;
  const hasLogs = total > 0;

  const totalH = total ? Math.max(3, Math.round((total / maxTotal) * BAR_MAX)) : 0;
  const riskH = highRisk ? Math.max(2, Math.round((highRisk / total) * totalH)) : 0;
  const normH = totalH - riskH;

  return (
    <button
      onClick={onClick}
      title={
        hasLogs
          ? total === 1
            ? t('audit.calendar.dayTooltipSingular', {
                total: formatNumber(total),
                highRisk: formatNumber(highRisk),
              })
            : t('audit.calendar.dayTooltipPlural', {
                total: formatNumber(total),
                highRisk: formatNumber(highRisk),
              })
          : t('audit.calendar.noEvents')
      }
      className={clsx(
        'relative flex h-[52px] select-none flex-col items-center justify-between rounded-lg px-1 pb-1.5 pt-2 font-semibold transition-colors duration-150',
        isSelected
          ? 'bg-primary-600 text-white'
          : isToday
            ? 'bg-primary-50 text-primary-700 ring-1 ring-inset ring-primary-300 dark:bg-primary-950/60 dark:text-primary-300 dark:ring-primary-700'
            : hasLogs
              ? 'cursor-pointer text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
              : 'cursor-default text-slate-400 hover:bg-slate-50 dark:text-slate-600 dark:hover:bg-slate-800/40'
      )}
    >
      <span className="text-xs leading-none">{day}</span>

      <div className="flex h-[24px] w-full items-end justify-center gap-[2px] px-[3px]">
        {hasLogs ? (
          <>
            {normH > 0 && (
              <div
                style={{ height: `${normH}px` }}
                className={clsx(
                  'flex-1 rounded-[3px]',
                  isSelected ? 'bg-white/55' : 'bg-primary-400 dark:bg-primary-500'
                )}
              />
            )}
            {riskH > 0 && (
              <div
                style={{ height: `${riskH}px` }}
                className={clsx(
                  'flex-1 rounded-[3px]',
                  isSelected ? 'bg-white/80' : 'bg-rose-400 dark:bg-rose-500'
                )}
              />
            )}
          </>
        ) : (
          <div className="h-[2px] w-full rounded-full bg-slate-100 dark:bg-slate-800/80" />
        )}
      </div>
    </button>
  );
}

/* ─── Selected date summary ──────────────────────────────────── */
function SelectedDateSummary({
  date,
  stats,
  onClear,
}: {
  date: Date;
  stats?: DayStats;
  onClear: () => void;
}) {
  const { t, formatDate, formatNumber } = useLanguage();

  return (
    <div className="mx-4 mb-4 overflow-hidden rounded-lg border border-primary-200 bg-primary-50/70 dark:border-primary-900 dark:bg-primary-950/30">
      <div className="flex items-center justify-between border-b border-primary-100 px-3.5 py-2 dark:border-primary-900/60">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-primary-700 dark:text-primary-300">
          <CalendarDays className="h-3.5 w-3.5" />
          {formatDate(date, {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })}
        </p>
        <button
          onClick={onClear}
          className="text-xs font-medium text-primary-600 transition-colors hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-200"
        >
          {t('common.clear')}
        </button>
      </div>

      {stats ? (
        <div className="grid grid-cols-2 gap-2 p-3">
          <div className="rounded-md border border-slate-200/80 bg-white px-3 py-2 text-center dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xl font-bold tabular-nums text-slate-900 dark:text-white">
              {formatNumber(stats.total)}
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {t('audit.kpi.totalEvents')}
            </div>
          </div>
          <div className="rounded-md border border-slate-200/80 bg-white px-3 py-2 text-center dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xl font-bold tabular-nums text-rose-600 dark:text-rose-400">
              {formatNumber(stats.highRisk)}
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {t('audit.calendar.highRisk')}
            </div>
          </div>
        </div>
      ) : (
        <p className="px-4 py-3.5 text-center text-xs text-slate-500 dark:text-slate-400">
          {t('audit.calendar.noEventsOnDate')}
        </p>
      )}
    </div>
  );
}

/* ─── Legend ─────────────────────────────────────────────────── */
function CalendarLegend() {
  const { t } = useLanguage();

  return (
    <div className="grid grid-cols-1 gap-2.5 border-t border-slate-100 px-5 py-4 dark:border-slate-800 sm:grid-cols-2 lg:grid-cols-1">
      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 sm:col-span-2 lg:col-span-1">
        {t('audit.calendar.legend')}
      </p>
      <div className="flex items-center gap-3">
        <div className="flex w-7 shrink-0 items-end gap-[3px]">
          <div className="h-3.5 flex-1 rounded-[3px] bg-primary-400 dark:bg-primary-500" />
          <div className="h-2.5 flex-1 rounded-[3px] bg-rose-400 dark:bg-rose-500" />
        </div>
        <span className="text-[11px] leading-snug text-slate-600 dark:text-slate-400">
          {t('audit.calendar.legendNormal')}{' '}
          <span className="text-primary-500">({t('audit.calendar.colorBlue')})</span> +{' '}
          {t('audit.calendar.legendHighRisk')}{' '}
          <span className="text-rose-500">({t('audit.calendar.colorRose')})</span>
        </span>
      </div>
      <div className="flex items-center gap-3">
        <div className="h-[2.5px] w-7 shrink-0 rounded-full bg-slate-200 dark:bg-slate-700" />
        <span className="text-[11px] text-slate-500 dark:text-slate-500">
          {t('audit.calendar.legendNoEvents')}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <div className="h-5 w-7 shrink-0 rounded-md bg-primary-600" />
        <span className="text-[11px] text-slate-600 dark:text-slate-400">
          {t('audit.calendar.legendSelectedDate')}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <div className="h-5 w-7 shrink-0 rounded-md bg-primary-50 ring-1 ring-primary-300 dark:bg-primary-950/60 dark:ring-primary-700" />
        <span className="text-[11px] text-slate-600 dark:text-slate-400">{t('common.today')}</span>
      </div>
    </div>
  );
}

/* ─── Calendar ───────────────────────────────────────────────── */
interface AuditCalendarProps {
  logs: AuditLog[];
  selectedDate: Date | null;
  onSelectDate: (d: Date | null) => void;
  className?: string;
}

export function AuditCalendar({
  logs,
  selectedDate,
  onSelectDate,
  className,
}: AuditCalendarProps) {
  const { t } = useLanguage();
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  /* Per-day event counts */
  const dayCounts = useMemo(() => {
    const map: Record<string, DayStats> = {};
    logs.forEach((l) => {
      const k = dayKey(new Date(l.createdAt));
      if (!map[k]) map[k] = { total: 0, highRisk: 0 };
      map[k].total++;
      if (isHighRisk(l.action)) map[k].highRisk++;
    });
    return map;
  }, [logs]);

  const maxTotal = useMemo(() => {
    const vals = Object.values(dayCounts).map((v) => v.total);
    return vals.length ? Math.max(...vals) : 1;
  }, [dayCounts]);

  /* Calendar grid cells */
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  function prevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else setViewMonth((m) => m - 1);
  }
  function nextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else setViewMonth((m) => m + 1);
  }
  function goToday() {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
  }
  function handleDayClick(day: number) {
    const clicked = new Date(viewYear, viewMonth, day);
    if (selectedDate && isSameDay(clicked, selectedDate)) onSelectDate(null);
    else onSelectDate(clicked);
  }

  const selectedStats = selectedDate ? dayCounts[dayKey(selectedDate)] : undefined;

  return (
    <ResponsiveCard
      title={
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-primary-50 dark:bg-primary-950/50 border border-primary-100 dark:border-primary-900/60 shrink-0">
            <CalendarDays className="h-4 w-4 text-primary-600 dark:text-primary-400" />
          </div>
          <span className="font-semibold text-slate-900 dark:text-white">
            {t('audit.calendar.title')}
          </span>
        </div>
      }
      subtitle={t('audit.calendar.subtitle')}
      padding="none"
      className={clsx('rounded-xl border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden', className)}
      headerClassName="px-5 py-4 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800"
    >
      <div className="space-y-4 px-5 pb-4 pt-5">
        <CalendarHeader
          month={viewMonth}
          year={viewYear}
          onPrev={prevMonth}
          onNext={nextMonth}
          onToday={goToday}
        />

        <div>
          {/* Weekday labels */}
          <div className="mb-1 grid grid-cols-7 gap-1">
            {[0, 1, 2, 3, 4, 5, 6].map((dayIndex) => (
              <div
                key={dayIndex}
                className="py-0.5 text-center text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-600"
              >
                {t(`common.weekdays.${dayIndex}`)}
              </div>
            ))}
          </div>

          {/* Day grid */}
          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, idx) => {
              if (!day) return <div key={idx} className="h-[54px]" />;
              const cellDate = new Date(viewYear, viewMonth, day);
              return (
                <CalendarDayCell
                  key={idx}
                  day={day}
                  stats={dayCounts[dayKey(cellDate)]}
                  maxTotal={maxTotal}
                  isToday={isSameDay(cellDate, today)}
                  isSelected={!!(selectedDate && isSameDay(cellDate, selectedDate))}
                  onClick={() => handleDayClick(day)}
                />
              );
            })}
          </div>
        </div>
      </div>

      {selectedDate && (
        <SelectedDateSummary
          date={selectedDate}
          stats={selectedStats}
          onClear={() => onSelectDate(null)}
        />
      )}

      <CalendarLegend />
    </ResponsiveCard>
  );
}
