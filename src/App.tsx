/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { AdminPage } from './components/AdminPage';
import { HeroInvitationBox } from './components/HeroInvitationBox';
import { PersonalMessageBox } from './components/PersonalMessageBox';
import { ScheduleBox } from './components/ScheduleBox';
import { VenueMapBox } from './components/VenueMapBox';
import { CustomScheduleSlot, INVITATION } from './data/invitation';
import {
  DEFAULT_SCHEDULE,
  GuestInvitePayload,
  encodeGuestInvite,
  readInviteFromLocation,
} from './utils/inviteCodec';

type MobileTab = 'schedule' | 'venue';

function isAdminLocation(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '/admin' || window.location.hash === '#/admin';
}

function getScheduleFromInvite(
  invite: GuestInvitePayload | null,
): CustomScheduleSlot {
  if (!invite) {
    return {
      date: DEFAULT_SCHEDULE.date,
      startTime: DEFAULT_SCHEDULE.startTime,
      endTime: DEFAULT_SCHEDULE.endTime,
      note: '',
    };
  }
  return {
    date: invite.date || DEFAULT_SCHEDULE.date,
    startTime: invite.startTime || DEFAULT_SCHEDULE.startTime,
    endTime: invite.endTime || DEFAULT_SCHEDULE.endTime,
    note: invite.scheduleNote ?? '',
  };
}

export default function App() {
  const prefersReducedMotion = useReducedMotion();
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() =>
    isAdminLocation(),
  );
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [inviteData, setInviteData] = useState<GuestInvitePayload | null>(() =>
    readInviteFromLocation(),
  );
  const [schedule, setSchedule] = useState<CustomScheduleSlot>(() =>
    getScheduleFromInvite(readInviteFromLocation()),
  );
  const [activeTab, setActiveTab] = useState<MobileTab>('schedule');

  const syncFromUrl = useCallback(() => {
    const admin = isAdminLocation();
    setIsAdminRoute(admin);
    if (!admin) {
      const parsed = readInviteFromLocation();
      setInviteData(parsed);
      setSchedule(getScheduleFromInvite(parsed));
    }
  }, []);

  useEffect(() => {
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, [syncFromUrl]);

  const navigateToHome = () => {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
    setInviteData(null);
    setSchedule(getScheduleFromInvite(null));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateBackToAdmin = () => {
    window.history.pushState({}, '', '/admin');
    setIsAdminRoute(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePreviewGuest = (guest: GuestInvitePayload) => {
    const token = encodeGuestInvite(guest);
    window.history.pushState({}, '', `/?invite=${token}`);
    setIsAdminRoute(false);
    setInviteData(guest);
    setSchedule(getScheduleFromInvite(guest));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpToDetails = (tab?: MobileTab) => {
    if (tab) setActiveTab(tab);
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024;
    const targetId = isMobile
      ? 'thong-tin'
      : tab === 'venue'
        ? 'dia-diem'
        : tab === 'schedule'
          ? 'thoi-gian'
          : 'thong-tin';
    const el =
      document.getElementById(targetId) ?? document.getElementById('thong-tin');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (isAdminRoute) {
    return (
      <AdminPage
        adminToken={adminToken}
        onAdminTokenChange={setAdminToken}
        onNavigateHome={navigateToHome}
        onPreviewGuest={handlePreviewGuest}
      />
    );
  }

  const recipient =
    inviteData?.name && inviteData.name.trim().length > 0
      ? inviteData.name.trim()
      : INVITATION.defaultRecipient;
  const personalMessage = inviteData?.message?.trim() ?? '';
  const suggestedSchedule = getScheduleFromInvite(inviteData);

  const reveal = (delay: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.42,
            delay,
            ease: [0.16, 1, 0.3, 1] as const,
          },
        };

  return (
    <div className="coquette-stripes min-h-dvh w-full">
      <header className="sticky top-0 z-30 border-b-2 border-dotted border-[#d29eae] bg-white/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-4 py-2.5 sm:px-6">
          <a
            href="#thiep-moi"
            className="font-script text-2xl font-bold whitespace-nowrap shrink-0 text-[#5a1a33]"
          >
            {INVITATION.host}
          </a>

          <nav
            aria-label="Điều hướng các mục"
            className="hidden items-center gap-6 text-sm font-bold text-[#8c5668] md:flex"
          >
            <a
              href="#thiep-moi"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#5a1a33]"
            >
              Thiệp mời
            </a>
            <a
              href="#thoi-gian"
              onClick={(e) => {
                e.preventDefault();
                jumpToDetails('schedule');
              }}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#5a1a33]"
            >
              Lịch hẹn
            </a>
            <a
              href="#dia-diem"
              onClick={(e) => {
                e.preventDefault();
                jumpToDetails('venue');
              }}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#5a1a33]"
            >
              Địa điểm
            </a>
          </nav>

          <button
            type="button"
            onClick={() => jumpToDetails('schedule')}
            className="min-h-9 cursor-pointer rounded-xl bg-[#5a1a33] px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 text-white transition-colors hover:bg-[#732344] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5a1a33] sm:text-sm"
          >
            Chọn giờ hẹn
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-3.5 pb-8 sm:space-y-6 sm:px-6">
        <motion.div id="thiep-moi" className="scroll-mt-16" {...reveal(0)}>
          <HeroInvitationBox
            recipient={recipient}
            hasPersonalNote={personalMessage.length > 0}
            onScrollToDetails={() => jumpToDetails()}
          />
        </motion.div>

        <div id="thong-tin" className="scroll-mt-20 space-y-4 sm:space-y-5">
          {personalMessage.length > 0 && (
            <motion.div {...reveal(0.05)}>
              <PersonalMessageBox
                recipient={recipient}
                message={personalMessage}
              />
            </motion.div>
          )}

          {/* Mobile compact 2-tab switcher */}
          <div
            role="tablist"
            aria-label="Chọn mục thông tin"
            className="grid grid-cols-2 gap-1.5 rounded-2xl border-2 border-[#d4a0b0] bg-white/95 p-1.5 shadow-xs lg:hidden"
          >
            {(
              [
                { id: 'schedule', label: 'Lịch hẹn', Icon: Calendar },
                { id: 'venue', label: 'Địa điểm', Icon: MapPin },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#5a1a33] text-white'
                      : 'text-[#7e4c5c] hover:bg-[#fdf3f6] hover:text-[#5a1a33]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
            <motion.div
              id="thoi-gian"
              className={`scroll-mt-20 lg:col-span-6 ${
                activeTab === 'schedule' ? 'block' : 'hidden lg:block'
              }`}
              {...reveal(0.08)}
            >
              <ScheduleBox
                recipient={recipient}
                schedule={schedule}
                adminSuggestedSchedule={suggestedSchedule}
                onScheduleChange={setSchedule}
              />
            </motion.div>

            <motion.div
              id="dia-diem"
              className={`scroll-mt-20 lg:col-span-6 ${
                activeTab === 'venue' ? 'block' : 'hidden lg:block'
              }`}
              {...reveal(0.12)}
            >
              <VenueMapBox />
            </motion.div>
          </div>
        </div>
      </main>

      <footer className="mx-auto max-w-5xl px-4 pb-8 pt-1 text-center sm:px-6">
        <div className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-2xl border border-[#d6a4b3] bg-white/92 px-5 py-2.5 text-xs font-semibold text-[#8c5a6b] backdrop-blur-xs">
          <span className="font-script text-xl font-bold text-[#5a1a33]">
            {INVITATION.host}
          </span>
          <span aria-hidden="true">·</span>
          <span>{INVITATION.dateLabelVi}</span>
          <span aria-hidden="true">·</span>
          <span>{INVITATION.venueName}</span>
        </div>
      </footer>

      {adminToken && (
        <button
          type="button"
          onClick={navigateBackToAdmin}
          className="fixed right-4 bottom-4 z-40 inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#5a1a33] px-4 py-2 text-xs font-semibold text-white shadow-lg transition-colors hover:bg-[#732344]"
        >
          Quay lại Admin
        </button>
      )}
    </div>
  );
}
