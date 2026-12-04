import { useEffect, useState } from 'react';
import { Calendar, Clock, ExternalLink, MapPin } from 'lucide-react';
import {
  CustomScheduleSlot,
  INVITATION,
  getGoogleCalendarUrl,
} from '../data/invitation';
import { DEFAULT_SCHEDULE, formatVietnameseDate } from '../utils/inviteCodec';

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function calculateCountdown(isoDate: string, startTime: string): CountdownState {
  const target = new Date(`${isoDate}T${startTime}:00+07:00`).getTime();
  const diff = Number.isNaN(target)
    ? new Date(INVITATION.eventIsoStart).getTime() - Date.now()
    : target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    isPast: false,
  };
}

interface ScheduleBoxProps {
  schedule: CustomScheduleSlot;
}

export function ScheduleBox({ schedule }: ScheduleBoxProps) {
  const fixedDate = DEFAULT_SCHEDULE.date;
  const [countdown, setCountdown] = useState<CountdownState>(() =>
    calculateCountdown(fixedDate, schedule.startTime),
  );

  useEffect(() => {
    setCountdown(calculateCountdown(fixedDate, schedule.startTime));
    const timer = window.setInterval(() => {
      setCountdown(calculateCountdown(fixedDate, schedule.startTime));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [fixedDate, schedule.startTime]);

  const pad = (value: number) => String(value).padStart(2, '0');
  const formattedDate = formatVietnameseDate(fixedDate);

  return (
    <section
      aria-label="Lịch hẹn và đếm ngược"
      className="stationery-box h-full rounded-[22px] p-1.5 sm:p-2"
    >
      <div className="stationery-box-inner flex h-full flex-col justify-between rounded-[16px] bg-white p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between gap-2 border-b border-dotted border-[#dfc0ca] pb-2.5">
            <h2 className="font-script text-2xl font-bold text-[#5a1a33] sm:text-3xl">
              Lịch hẹn kỉ yếu
            </h2>
            <Calendar className="h-4 w-4 text-[#c68e9e]" aria-hidden="true" />
          </div>

          <div className="mt-3.5 rounded-xl border border-[#efd7df] bg-[#fdf6f8] px-3.5 py-3.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm font-bold text-[#5a1a33] sm:text-base">
                {formattedDate}
              </p>
              <p className="text-base font-bold tabular-nums text-[#9e536d] sm:text-lg">
                {schedule.startTime} – {schedule.endTime}
              </p>
            </div>

            {schedule.note?.trim() && (
              <p className="mt-1.5 text-xs font-semibold text-[#7e4c5c]">
                Ghi chú: {schedule.note.trim()}
              </p>
            )}

            {!countdown.isPast ? (
              <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                {[
                  {
                    label: 'Ngày',
                    value: pad(countdown.days),
                    tint: 'bg-[#f1f7ff] border-[#cce0fb]',
                  },
                  {
                    label: 'Giờ',
                    value: pad(countdown.hours),
                    tint: 'bg-white border-[#edd3dc]',
                  },
                  {
                    label: 'Phút',
                    value: pad(countdown.minutes),
                    tint: 'bg-[#f1f7ff] border-[#cce0fb]',
                  },
                  {
                    label: 'Giây',
                    value: pad(countdown.seconds),
                    tint: 'bg-white border-[#edd3dc]',
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`rounded-lg border border-dotted py-2 ${item.tint}`}
                  >
                    <div className="text-xl font-bold leading-tight tabular-nums text-[#5a1a33]">
                      {item.value}
                    </div>
                    <div className="mt-0.5 text-[11px] font-semibold text-[#8c5a6b]">
                      {item.label}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-center text-xs font-semibold text-[#8c5a6b]">
                Buổi chụp kỉ yếu đã diễn ra.
              </p>
            )}
          </div>

          <div className="mt-3.5 space-y-2 rounded-xl border border-dotted border-[#e2c6d0] bg-[#fdf8fa] px-3.5 py-3 text-xs font-semibold text-[#7e4c5c]">
            <p className="flex items-center gap-2">
              <Clock
                className="h-3.5 w-3.5 shrink-0 text-[#c68e9e]"
                aria-hidden="true"
              />
              <span>
                Khung giờ:{' '}
                <strong className="text-[#5a1a33]">
                  {schedule.startTime} – {schedule.endTime}
                </strong>{' '}
                (duy nhất 1 ngày)
              </span>
            </p>
            <p className="flex items-center gap-2">
              <MapPin
                className="h-3.5 w-3.5 shrink-0 text-[#c68e9e]"
                aria-hidden="true"
              />
              <span>
                Địa điểm:{' '}
                <strong className="text-[#5a1a33]">
                  {INVITATION.venueName}
                </strong>
              </span>
            </p>
          </div>
        </div>

        <div className="mt-4">
          <a
            href={getGoogleCalendarUrl(schedule)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#5a1a33] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#732344]"
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            Thêm vào Google Calendar
          </a>
        </div>
      </div>
    </section>
  );
}
