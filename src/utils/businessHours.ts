import { useEffect, useState } from 'react';
import { BUSINESS_HOURS, type DaySchedule } from '../data/fleuroadData';

export interface LiveBusinessStatus {
  dayIndex: number;
  todaySchedule: DaySchedule;
  isOpen: boolean;
  formattedTime: string;
  formattedTimeShort: string;
  statusTitle: string;
  statusDetail: string;
  compactLabel: string;
}

export function getKoreaTimeParts(date: Date): {
  dayIndex: number;
  hours: number;
  minutes: number;
  seconds: number;
} {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Seoul',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const parts = formatter.formatToParts(date);
    const get = (type: string) =>
      parts.find((p) => p.type === type)?.value || '';
    const weekdayMap: Record<string, number> = {
      Sun: 0,
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
    };
    const dayIndex = weekdayMap[get('weekday')] ?? date.getDay();
    const rawHour = Number(get('hour'));
    const hours = rawHour === 24 ? 0 : rawHour;
    const minutes = Number(get('minute'));
    const seconds = Number(get('second'));
    return { dayIndex, hours, minutes, seconds };
  } catch {
    return {
      dayIndex: date.getDay(),
      hours: date.getHours(),
      minutes: date.getMinutes(),
      seconds: date.getSeconds(),
    };
  }
}

export function getKoreaNowMinutes(date = new Date()): number {
  const { hours, minutes } = getKoreaTimeParts(date);
  return hours * 60 + minutes;
}

export function getKoreaDateIso(offsetDays = 0): string {
  const target = new Date(Date.now() + offsetDays * 24 * 60 * 60 * 1000);
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Seoul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const parts = formatter.formatToParts(target);
    const get = (type: string) =>
      parts.find((p) => p.type === type)?.value || '';
    const y = get('year');
    const m = get('month');
    const d = get('day');
    if (y && m && d) {
      return `${y}-${m}-${d}`;
    }
  } catch {
    // Fallback to fixed UTC+9 calculation (Korea does not observe DST)
  }
  const kst = new Date(target.getTime() + 9 * 60 * 60 * 1000);
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, '0');
  const d = String(kst.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getKoreaWeekdayFromIso(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) {
    return getKoreaTimeParts(new Date()).dayIndex;
  }
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function formatKoreaDisplayDate(date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'Asia/Seoul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  } catch {
    return getKoreaDateIso(0).replace(/-/g, '. ') + '.';
  }
}

function formatDurationMinutes(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h > 0 && m > 0) return `${h}시간 ${m}분`;
  if (h > 0) return `${h}시간`;
  return `${m}분`;
}

export function computeLiveBusinessStatus(date: Date): LiveBusinessStatus {
  const { dayIndex, hours, minutes, seconds } = getKoreaTimeParts(date);
  const todaySchedule =
    BUSINESS_HOURS.find((s) => s.day === dayIndex) || BUSINESS_HOURS[0];

  const currentMin = hours * 60 + minutes;
  const isOpen =
    currentMin >= todaySchedule.openMinutes &&
    currentMin < todaySchedule.closeMinutes;

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  const formattedTime = `${hh}:${mm}:${ss}`;
  const formattedTimeShort = `${hh}:${mm}`;

  const closeH = String(Math.floor(todaySchedule.closeMinutes / 60)).padStart(
    2,
    '0'
  );
  const closeM = String(todaySchedule.closeMinutes % 60).padStart(2, '0');
  const openH = String(Math.floor(todaySchedule.openMinutes / 60)).padStart(
    2,
    '0'
  );
  const openM = String(todaySchedule.openMinutes % 60).padStart(2, '0');

  if (isOpen) {
    const remaining = todaySchedule.closeMinutes - currentMin;
    return {
      dayIndex,
      todaySchedule,
      isOpen: true,
      formattedTime,
      formattedTimeShort,
      statusTitle: '현재 영업 중',
      statusDetail: `${closeH}:${closeM} 마감 (${formatDurationMinutes(remaining)} 남음)`,
      compactLabel: `영업 중 · ${closeH}:${closeM} 마감`,
    };
  }

  if (currentMin < todaySchedule.openMinutes) {
    const untilOpen = todaySchedule.openMinutes - currentMin;
    return {
      dayIndex,
      todaySchedule,
      isOpen: false,
      formattedTime,
      formattedTimeShort,
      statusTitle: '오픈 전 · 무인픽업 가능',
      statusDetail: `오늘 ${openH}:${openM} 오픈 (${formatDurationMinutes(untilOpen)} 후)`,
      compactLabel: `오픈 전 (${openH}:${openM}) · 무인픽업`,
    };
  }

  const nextDayIndex = (dayIndex + 1) % 7;
  const nextSchedule =
    BUSINESS_HOURS.find((s) => s.day === nextDayIndex) || BUSINESS_HOURS[0];
  const nextOpenH = String(Math.floor(nextSchedule.openMinutes / 60)).padStart(
    2,
    '0'
  );
  const nextOpenM = String(nextSchedule.openMinutes % 60).padStart(2, '0');

  return {
    dayIndex,
    todaySchedule,
    isOpen: false,
    formattedTime,
    formattedTimeShort,
    statusTitle: '영업 종료 · 24시 무인픽업',
    statusDetail: `내일(${nextSchedule.name}) ${nextOpenH}:${nextOpenM} 오픈`,
    compactLabel: '영업 종료 · 24시 무인픽업',
  };
}

export function useLiveBusinessStatus(): LiveBusinessStatus {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return computeLiveBusinessStatus(now);
}
