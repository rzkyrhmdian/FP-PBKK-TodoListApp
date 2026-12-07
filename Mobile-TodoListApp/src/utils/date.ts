import { AVATAR_PALETTE } from '../constants/theme';

export const MONTH_NAMES_FULL_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export const MONTH_NAMES_SHORT_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

export const DAY_NAMES_ID = [
  'Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu',
];

export function toDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function getTodayDateKey(): string {
  const now = new Date();
  return toDateKey(now.getFullYear(), now.getMonth(), now.getDate());
}

export function extractDateKey(dateStr?: string | null): string {
  if (!dateStr) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr.slice(0, 10);
  return toDateKey(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isTodayDate(dateStr?: string | null): boolean {
  const key = extractDateKey(dateStr);
  return !!key && key === getTodayDateKey();
}

export function combineDateAndTimeToIso(dateKey: string, timeStr = '23:59'): string | undefined {
  if (!dateKey || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey.trim())) return undefined;
  const [y, m, d] = dateKey.trim().split('-').map(Number);
  const [hh, mm] = (timeStr || '23:59').split(':').map((v) => Number(v));
  const safeH = Number.isFinite(hh) && hh >= 0 && hh <= 23 ? hh : 23;
  const safeM = Number.isFinite(mm) && mm >= 0 && mm <= 59 ? mm : 59;
  const localDate = new Date(y, m - 1, d, safeH, safeM, 0, 0);
  if (isNaN(localDate.getTime())) return undefined;
  return localDate.toISOString();
}

export function formatDateIndo(dateStr?: string | null): string {
  const key = extractDateKey(dateStr);
  if (!key) return 'Tanpa tenggat';

  const [year, month, day] = key.split('-').map(Number);
  if (!year || !month || !day) return key;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(year, month - 1, day);
  target.setHours(0, 0, 0, 0);

  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  const base = `${day} ${MONTH_NAMES_SHORT_ID[month - 1]} ${year}`;

  if (diffDays === 0) return `${base} (Hari Ini)`;
  if (diffDays === 1) return `${base} (Besok)`;
  return base;
}

export function formatTimeWIB(dateStr?: string | null): string {
  if (!dateStr) return '23:59 WIB';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '23:59 WIB';

  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes} WIB`;
}

export function extractTimeHHMM(dateStr?: string | null): string {
  if (!dateStr) return '23:59';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '23:59';
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function formatFullDateIndo(dateOrKey: Date | string): string {
  let date: Date;
  if (typeof dateOrKey === 'string') {
    const [y, m, d] = extractDateKey(dateOrKey).split('-').map(Number);
    date = new Date(y, m - 1, d);
  } else {
    date = dateOrKey;
  }
  if (isNaN(date.getTime())) return '';
  const dayName = DAY_NAMES_ID[date.getDay()];
  return `${dayName}, ${date.getDate()} ${MONTH_NAMES_SHORT_ID[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatRelativeTime(dateStr?: string | null): string {
  if (!dateStr) return 'Baru saja';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return 'Baru saja';

  const diffMin = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (diffMin < 1) return 'Baru saja';
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} jam lalu`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Kemarin';
  if (diffDays < 7) return `${diffDays} hari lalu`;
  return formatDateIndo(dateStr);
}

export function normalizePriority(priority?: string | null): 'low' | 'medium' | 'high' {
  const p = (priority || '').toLowerCase();
  if (p === 'high' || p === 'tinggi') return 'high';
  if (p === 'low' || p === 'rendah') return 'low';
  return 'medium';
}

export function getPriorityLabel(priority?: string | null): 'Tinggi' | 'Sedang' | 'Rendah' {
  switch (normalizePriority(priority)) {
    case 'high':
      return 'Tinggi';
    case 'low':
      return 'Rendah';
    default:
      return 'Sedang';
  }
}

export function getInitials(name?: string | null, username?: string | null): string {
  const src = (name || username || 'U').trim();
  const parts = src.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return src.slice(0, 2).toUpperCase();
}

export function getAvatarColor(seed?: string | null): string {
  if (!seed) return AVATAR_PALETTE[0];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}
