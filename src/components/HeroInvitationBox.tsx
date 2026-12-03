import { ChevronDown } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { INVITATION } from '../data/invitation';
import {
  ArchedDateEmblem,
  RoseFlourish,
  SatinRibbonBow,
  WatercolorButterfly,
} from './StationeryOrnaments';

interface HeroInvitationBoxProps {
  recipient: string;
  hasPersonalNote: boolean;
  onScrollToDetails: () => void;
}

export function HeroInvitationBox({
  recipient,
  hasPersonalNote,
  onScrollToDetails,
}: HeroInvitationBoxProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      aria-label="Thiệp mời kỉ yếu chính"
      className="flex flex-col items-center justify-center py-2 sm:min-h-[calc(100dvh-68px)] sm:py-4"
    >
      <div className="relative mx-auto w-full max-w-3xl pt-8 sm:pt-10">
        <div className="pointer-events-none absolute top-0 left-1/2 z-20 -translate-x-1/2">
          <SatinRibbonBow className="h-20 w-44 sm:h-24 sm:w-56" />
        </div>

        <div className="stationery-box overflow-hidden rounded-[24px] p-2 sm:rounded-[28px] sm:p-3">
          <div className="stationery-box-inner relative overflow-hidden rounded-[18px] bg-white px-4 pb-5 pt-11 text-center sm:rounded-[20px] sm:px-9 sm:pb-7 sm:pt-14">
            <WatercolorButterfly className="pointer-events-none absolute -right-4 -bottom-4 h-36 w-36 opacity-80 sm:h-48 sm:w-48" />

            <div className="relative z-10 mx-auto max-w-xl">
              <h1 className="font-script title-rose-outline text-balance text-4xl font-bold leading-[1.06] sm:text-6xl">
                {INVITATION.title}
              </h1>

              <p className="mt-1 text-xs font-medium tracking-[0.26em] text-[#b47e8f] uppercase sm:text-sm">
                from
              </p>

              <p className="font-script host-rose-gradient text-4xl font-bold leading-tight sm:text-5xl">
                {INVITATION.host}
              </p>

              <div className="mx-auto mt-1.5 max-w-[270px] sm:max-w-[300px]">
                <ArchedDateEmblem />
              </div>

              <div className="mt-0.5">
                <p className="text-xl font-bold tracking-[0.05em] text-[#5a1a33] sm:text-2xl">
                  {INVITATION.venueName}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-[#7e4c5c] sm:text-sm">
                  {INVITATION.venueAddress}
                </p>
              </div>

              <div className="mx-auto mt-4 max-w-sm">
                <p className="text-xs font-bold tracking-[0.18em] text-[#a56f81] uppercase sm:text-sm">
                  Thân mời
                </p>
                <p className="mt-0.5 text-xl font-bold text-[#5a1a33] sm:text-2xl">
                  {recipient}
                </p>
                <div
                  aria-hidden="true"
                  className="mx-auto mt-1.5 border-b-2 border-dotted border-[#c996a5]"
                />
                <p className="font-script mt-1.5 text-2xl font-semibold text-[#b47e8f] sm:text-3xl">
                  {INVITATION.inviteLine}
                </p>
              </div>

              <div className="mt-3 flex flex-col items-center">
                <a
                  href={`tel:${INVITATION.phone}`}
                  className="font-script text-xl font-semibold text-[#a56f81] transition-colors hover:text-[#5a1a33] sm:text-2xl"
                >
                  contact: {INVITATION.phone}
                </a>
                <RoseFlourish className="-mt-1 h-6 w-52 sm:h-7 sm:w-64" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onScrollToDetails}
        className="group mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#d6a2b1] bg-white/95 px-5 py-2 text-xs font-bold text-[#5a1a33] shadow-sm backdrop-blur-xs transition-colors duration-150 hover:bg-[#fdf3f6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5a1a33] sm:mt-5 sm:text-sm"
      >
        <span>
          {hasPersonalNote
            ? 'Kéo xuống đọc tâm tư & thông tin'
            : 'Kéo xuống kiểm tra thông tin & lịch hẹn'}
        </span>
        <motion.span
          aria-hidden="true"
          animate={prefersReducedMotion ? undefined : { y: [0, 3, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          className="inline-flex text-[#b4768a] group-hover:text-[#5a1a33]"
        >
          <ChevronDown className="h-4 w-4" />
        </motion.span>
      </button>
    </section>
  );
}
