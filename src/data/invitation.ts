export const INVITATION = {
  title: 'Yearbook invitations',
  host: 'Lê Minh Anh',
  dayOfWeek: 'SUNDAY',
  monthLabel: 'december',
  dayNumber: '27',
  year: '2026',
  timeRange: '9h30-11h15 AM',
  dateLabelVi: 'Chủ nhật, 27/12/2026',
  timeLabelVi: '09:30 – 11:15',
  eventIsoStart: '2026-12-27T09:30:00+07:00',
  venueName: 'THPT QUANG TRUNG ĐỐNG ĐA',
  venueAddress: 'Số 178 đường Láng, quận Đống Đa, Hà Nội',
  defaultRecipient: 'bạn',
  inviteLine: "you're invited to my yearbook day",
  phone: '0983368863',
  phoneFormatted: '0983 368 863',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=THPT+Quang+Trung+Dong+Da+178+Duong+Lang+Ha+Noi',
  mapsEmbedUrl:
    'https://www.google.com/maps?q=THPT+Quang+Trung+Dong+Da,+178+Duong+Lang,+Dong+Da,+Ha+Noi&output=embed',
} as const;

export interface CustomScheduleSlot {
  date: string; // Fixed YYYY-MM-DD (2026-12-27)
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  note?: string;
}

function toUtcCalendarStamp(isoDate: string, timeHHmm: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const [hh, mm] = timeHHmm.split(':').map(Number);
  // Treat input as Asia/Ho_Chi_Minh (UTC+7)
  const utcMs = Date.UTC(y || 2026, (m || 12) - 1, d || 27, (hh || 10) - 7, mm || 0, 0);
  const dt = new Date(utcMs);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${dt.getUTCFullYear()}${pad(dt.getUTCMonth() + 1)}${pad(dt.getUTCDate())}T${pad(dt.getUTCHours())}${pad(dt.getUTCMinutes())}00Z`;
}

export function getGoogleCalendarUrl(slot?: CustomScheduleSlot): string {
  const date = '2026-12-27';
  const startTime = slot?.startTime ?? '09:30';
  const endTime = slot?.endTime ?? '11:15';
  const startStamp = toUtcCalendarStamp(date, startTime);
  const endStamp = toUtcCalendarStamp(date, endTime);
  const extraNote = slot?.note?.trim() ? ` Ghi chú: ${slot.note.trim()}.` : '';

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Yearbook Day - ${INVITATION.host}`,
    dates: `${startStamp}/${endStamp}`,
    details: `${INVITATION.title} from ${INVITATION.host}.${extraNote} Liên hệ: ${INVITATION.phone}`,
    location: `${INVITATION.venueName}, ${INVITATION.venueAddress}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

