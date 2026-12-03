export interface GuestInvitePayload {
  id?: string;
  name: string;
  message: string;
  date: string; // YYYY-MM-DD, default 2026-12-27
  startTime: string; // HH:mm, default 09:00
  endTime: string; // HH:mm, default 11:00
  scheduleNote?: string;
  updatedAt?: string;
}

export const DEFAULT_SCHEDULE = {
  date: '2026-12-27',
  startTime: '09:00',
  endTime: '11:00',
} as const;

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeGuestInvite(payload: GuestInvitePayload): string {
  const compact = {
    n: payload.name.trim(),
    m: payload.message.trim(),
    d: payload.date || DEFAULT_SCHEDULE.date,
    s: payload.startTime || DEFAULT_SCHEDULE.startTime,
    e: payload.endTime || DEFAULT_SCHEDULE.endTime,
    t: (payload.scheduleNote ?? '').trim(),
  };
  return toBase64Url(JSON.stringify(compact));
}

export function decodeGuestInvite(token: string): GuestInvitePayload | null {
  try {
    const json = fromBase64Url(token);
    const parsed = JSON.parse(json) as {
      n?: string;
      m?: string;
      d?: string;
      s?: string;
      e?: string;
      t?: string;
    };
    return {
      name: typeof parsed.n === 'string' ? parsed.n.slice(0, 50) : '',
      message: typeof parsed.m === 'string' ? parsed.m.slice(0, 600) : '',
      date:
        typeof parsed.d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.d)
          ? parsed.d
          : DEFAULT_SCHEDULE.date,
      startTime:
        typeof parsed.s === 'string' && /^\d{2}:\d{2}$/.test(parsed.s)
          ? parsed.s
          : DEFAULT_SCHEDULE.startTime,
      endTime:
        typeof parsed.e === 'string' && /^\d{2}:\d{2}$/.test(parsed.e)
          ? parsed.e
          : DEFAULT_SCHEDULE.endTime,
      scheduleNote: typeof parsed.t === 'string' ? parsed.t.slice(0, 160) : '',
    };
  } catch {
    return null;
  }
}

export function buildGuestInviteUrl(payload: GuestInvitePayload): string {
  const base =
    typeof window !== 'undefined'
      ? `${window.location.origin}/`
      : 'https://example.com/';
  const url = new URL(base);
  url.searchParams.set('invite', encodeGuestInvite(payload));
  return url.toString();
}

export function readInviteFromLocation(): GuestInvitePayload | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const token = params.get('invite');
  if (token) {
    return decodeGuestInvite(token);
  }
  const legacyName = params.get('to') ?? params.get('name') ?? params.get('guest');
  if (legacyName && legacyName.trim()) {
    return {
      name: legacyName.trim().slice(0, 50),
      message: '',
      date: DEFAULT_SCHEDULE.date,
      startTime: DEFAULT_SCHEDULE.startTime,
      endTime: DEFAULT_SCHEDULE.endTime,
      scheduleNote: '',
    };
  }
  return null;
}

export function formatVietnameseDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return 'Chủ nhật, 27/12/2026';
  }
  const [year, month, day] = parts;
  const dateObj = new Date(year, month - 1, day);
  const weekdays = [
    'Chủ nhật',
    'Thứ Hai',
    'Thứ Ba',
    'Thứ Tư',
    'Thứ Năm',
    'Thứ Sáu',
    'Thứ Bảy',
  ];
  const weekday = weekdays[dateObj.getDay()] ?? '';
  const dd = String(day).padStart(2, '0');
  const mm = String(month).padStart(2, '0');
  return `${weekday}, ${dd}/${mm}/${year}`;
}
