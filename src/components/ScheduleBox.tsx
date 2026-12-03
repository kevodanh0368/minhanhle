import { useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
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

const PRESET_SLOTS = [
  { label: '09:00–09:30', startTime: '09:00', endTime: '09:30' },
  { label: '09:30–10:00', startTime: '09:30', endTime: '10:00' },
  { label: '10:00–10:30', startTime: '10:00', endTime: '10:30' },
  { label: '10:30–11:00', startTime: '10:30', endTime: '11:00' },
  { label: 'Cả buổi', startTime: '09:00', endTime: '11:00' },
] as const;

interface ScheduleBoxProps {
  recipient: string;
  schedule: CustomScheduleSlot;
  adminSuggestedSchedule: CustomScheduleSlot;
  onScheduleChange: (next: CustomScheduleSlot) => void;
}

export function ScheduleBox({
  recipient,
  schedule,
  adminSuggestedSchedule,
  onScheduleChange,
}: ScheduleBoxProps) {
  const [countdown, setCountdown] = useState<CountdownState>(() =>
    calculateCountdown(schedule.date, schedule.startTime),
  );
  const [showCustomInputs, setShowCustomInputs] = useState(
    () =>
      schedule.date !== DEFAULT_SCHEDULE.date ||
      Boolean(schedule.note?.trim()),
  );
  const [copiedSlot, setCopiedSlot] = useState(false);

  useEffect(() => {
    setCountdown(calculateCountdown(schedule.date, schedule.startTime));
    const timer = window.setInterval(() => {
      setCountdown(calculateCountdown(schedule.date, schedule.startTime));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [schedule.date, schedule.startTime]);

  const pad = (value: number) => String(value).padStart(2, '0');
  const formattedDate = formatVietnameseDate(schedule.date);

  const handleCopySchedule = async () => {
    const notePart = schedule.note?.trim() ? ` (${schedule.note.trim()})` : '';
    const text = `Chào ${INVITATION.host}, mình là ${recipient}. Mình hẹn chụp kỉ yếu khung giờ ${schedule.startTime} – ${schedule.endTime}, ${formattedDate} tại ${INVITATION.venueName}${notePart}.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSlot(true);
      window.setTimeout(() => setCopiedSlot(false), 2000);
    } catch {
      setCopiedSlot(false);
    }
  };

  return (
    <section
      aria-label="Lịch hẹn và điều chỉnh giờ"
      className="stationery-box h-full rounded-[22px] p-1.5 sm:p-2"
    >
      <div className="stationery-box-inner flex h-full flex-col justify-between rounded-[16px] bg-white p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between gap-2 border-b border-dotted border-[#dfc0ca] pb-2.5">
            <h2 className="font-script text-2xl font-bold text-[#5a1a33] sm:text-3xl">
              Lịch hẹn &amp; Chọn giờ
            </h2>
            <Calendar className="h-4 w-4 text-[#c68e9e]" aria-hidden="true" />
          </div>

          {/* Compact schedule summary + countdown row */}
          <div className="mt-3.5 rounded-xl border border-[#efd7df] bg-[#fdf6f8] px-3.5 py-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm font-bold text-[#5a1a33]">
                {formattedDate}
              </p>
              <p className="text-base font-bold tabular-nums text-[#9e536d]">
                {schedule.startTime} – {schedule.endTime}
              </p>
            </div>
            {schedule.note?.trim() && (
              <p className="mt-1 text-xs font-semibold text-[#7e4c5c]">
                Ghi chú: {schedule.note.trim()}
              </p>
            )}

            {!countdown.isPast && (
              <div className="mt-2.5 grid grid-cols-4 gap-1.5 text-center">
                {[
                  { label: 'Ngày', value: pad(countdown.days), tint: 'bg-[#f1f7ff] border-[#cce0fb]' },
                  { label: 'Giờ', value: pad(countdown.hours), tint: 'bg-white border-[#edd3dc]' },
                  { label: 'Phút', value: pad(countdown.minutes), tint: 'bg-[#f1f7ff] border-[#cce0fb]' },
                  { label: 'Giây', value: pad(countdown.seconds), tint: 'bg-white border-[#edd3dc]' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`rounded-lg border border-dotted py-1.5 ${item.tint}`}
                  >
                    <div className="text-lg font-bold leading-tight tabular-nums text-[#5a1a33]">
                      {item.value}
                    </div>
                    <div className="text-[10px] font-semibold text-[#8c5a6b]">
                      {item.label}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 1-tap preset time slots */}
          <div className="mt-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5a1a33]">
                <Clock className="h-3.5 w-3.5 text-[#c68e9e]" aria-hidden="true" />
                Điều chỉnh giờ phù hợp với bạn
              </span>
              <button
                type="button"
                onClick={() => onScheduleChange({ ...adminSuggestedSchedule })}
                className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold text-[#9a6375] hover:text-[#5a1a33]"
              >
                <RotateCcw className="h-3 w-3" />
                Mặc định
              </button>
            </div>

            <div className="mt-2 grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap">
              {PRESET_SLOTS.map((preset) => {
                const active =
                  schedule.date === DEFAULT_SCHEDULE.date &&
                  schedule.startTime === preset.startTime &&
                  schedule.endTime === preset.endTime;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      onScheduleChange({
                        ...schedule,
                        date: DEFAULT_SCHEDULE.date,
                        startTime: preset.startTime,
                        endTime: preset.endTime,
                      })
                    }
                    className={`min-h-9 cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                      active
                        ? 'border-[#5a1a33] bg-[#5a1a33] text-white'
                        : 'border-[#e4cbd4] bg-[#fdf8fa] text-[#7e4c5c] hover:border-[#c68e9e] hover:text-[#5a1a33]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Collapsible custom date/time/note */}
            <button
              type="button"
              onClick={() => setShowCustomInputs((prev) => !prev)}
              aria-expanded={showCustomInputs}
              className="mt-2.5 inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[#8c5a6b] transition-colors hover:text-[#5a1a33]"
            >
              <span>Tùy chỉnh ngày, giờ khác &amp; ghi chú</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  showCustomInputs ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showCustomInputs && (
              <div className="mt-2.5 space-y-2 rounded-xl border border-dotted border-[#e2c6d0] bg-[#fdf8fa] p-3">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label
                      htmlFor="custom-date"
                      className="mb-1 block text-[11px] font-bold text-[#7e4c5c]"
                    >
                      Ngày
                    </label>
                    <input
                      id="custom-date"
                      type="date"
                      value={schedule.date}
                      onChange={(e) =>
                        onScheduleChange({
                          ...schedule,
                          date: e.target.value || DEFAULT_SCHEDULE.date,
                        })
                      }
                      className="min-h-9 w-full rounded-lg border border-[#dfc0ca] bg-white px-2 py-1 text-xs font-bold tabular-nums text-[#5a1a33] focus:border-[#a9677b] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="custom-start"
                      className="mb-1 block text-[11px] font-bold text-[#7e4c5c]"
                    >
                      Từ giờ
                    </label>
                    <input
                      id="custom-start"
                      type="time"
                      value={schedule.startTime}
                      onChange={(e) =>
                        onScheduleChange({
                          ...schedule,
                          startTime:
                            e.target.value || DEFAULT_SCHEDULE.startTime,
                        })
                      }
                      className="min-h-9 w-full rounded-lg border border-[#dfc0ca] bg-white px-2 py-1 text-xs font-bold tabular-nums text-[#5a1a33] focus:border-[#a9677b] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="custom-end"
                      className="mb-1 block text-[11px] font-bold text-[#7e4c5c]"
                    >
                      Đến giờ
                    </label>
                    <input
                      id="custom-end"
                      type="time"
                      value={schedule.endTime}
                      onChange={(e) =>
                        onScheduleChange({
                          ...schedule,
                          endTime: e.target.value || DEFAULT_SCHEDULE.endTime,
                        })
                      }
                      className="min-h-9 w-full rounded-lg border border-[#dfc0ca] bg-white px-2 py-1 text-xs font-bold tabular-nums text-[#5a1a33] focus:border-[#a9677b] focus:outline-none"
                    />
                  </div>
                </div>

                <input
                  id="custom-schedule-note"
                  type="text"
                  maxLength={140}
                  value={schedule.note ?? ''}
                  onChange={(e) =>
                    onScheduleChange({ ...schedule, note: e.target.value })
                  }
                  aria-label="Ghi chú lịch hẹn cá nhân"
                  placeholder="Ghi chú riêng (VD: Mình qua cổng lúc 9h30 nhé...)"
                  className="min-h-9 w-full rounded-lg border border-[#dfc0ca] bg-white px-2.5 py-1 text-xs font-semibold text-[#5a1a33] placeholder:text-[#b78f9c] focus:border-[#a9677b] focus:outline-none"
                />
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <a
            href={getGoogleCalendarUrl(schedule)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-[#5a1a33] px-3 py-2 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#732344] sm:text-sm"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            Google Calendar
          </a>

          <button
            type="button"
            onClick={handleCopySchedule}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#d6a2b1] bg-[#fdf3f6] px-3 py-2 text-xs font-semibold whitespace-nowrap text-[#5a1a33] transition-colors hover:bg-[#f8e4ea] sm:text-sm"
          >
            {copiedSlot ? (
              <>
                <Check className="h-3.5 w-3.5 shrink-0" />
                Đã sao chép
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 shrink-0" />
                Chép lịch hẹn
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
