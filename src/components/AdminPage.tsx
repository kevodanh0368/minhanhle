import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Eye,
  EyeOff,
  Heart,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { INVITATION } from '../data/invitation';
import {
  DEFAULT_SCHEDULE,
  GuestInvitePayload,
  buildGuestInviteUrl,
  formatVietnameseDate,
} from '../utils/inviteCodec';
import { SatinRibbonBow } from './StationeryOrnaments';

interface SavedGuest extends GuestInvitePayload {
  id: string;
  updatedAt: string;
}

interface AdminAuthStatus {
  configured: boolean;
  authenticated: boolean;
  username: string | null;
}

const ADMIN_STORAGE_KEY = 'yearbook_admin_guests_le_minh_anh_v1';

const ADMIN_QUICK_SLOTS = [
  { label: '09:00 – 09:30', startTime: '09:00', endTime: '09:30' },
  { label: '09:30 – 10:00', startTime: '09:30', endTime: '10:00' },
  { label: '10:00 – 10:30', startTime: '10:00', endTime: '10:30' },
  { label: '10:30 – 11:00', startTime: '10:30', endTime: '11:00' },
  { label: '09:00 – 11:00', startTime: '09:00', endTime: '11:00' },
] as const;

function loadSavedGuests(): SavedGuest[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ADMIN_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface AdminPageProps {
  adminToken: string | null;
  onAdminTokenChange: (token: string | null) => void;
  onNavigateHome: () => void;
  onPreviewGuest: (guest: GuestInvitePayload) => void;
}

export function AdminPage({
  adminToken,
  onAdminTokenChange,
  onNavigateHome,
  onPreviewGuest,
}: AdminPageProps) {
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [guests, setGuests] = useState<SavedGuest[]>(() => loadSavedGuests());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [date, setDate] = useState<string>(DEFAULT_SCHEDULE.date);
  const [startTime, setStartTime] = useState<string>(DEFAULT_SCHEDULE.startTime);
  const [endTime, setEndTime] = useState<string>(DEFAULT_SCHEDULE.endTime);
  const [scheduleNote, setScheduleNote] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    let active = true;
    const checkStatus = async () => {
      setAuthLoading(true);
      setAuthError(null);
      try {
        const headers: Record<string, string> = {};
        if (adminToken) {
          headers.Authorization = `Bearer ${adminToken}`;
        }
        const res = await fetch('/api/admin/status', { headers });
        if (!res.ok) {
          throw new Error('Không thể kiểm tra trạng thái đăng nhập.');
        }
        const data = (await res.json()) as AdminAuthStatus;
        if (!active) return;
        setAuthStatus(data);
        if (!data.authenticated && adminToken) {
          onAdminTokenChange(null);
        }
      } catch {
        if (!active) return;
        setAuthStatus({
          configured: true,
          authenticated: false,
          username: null,
        });
        setAuthError('Không thể kết nối máy chủ xác thực. Vui lòng thử lại.');
      } finally {
        if (active) setAuthLoading(false);
      }
    };
    void checkStatus();
    return () => {
      active = false;
    };
  }, [adminToken, onAdminTokenChange]);

  const handleAuthSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError(null);

    const isSetupMode = authStatus !== null && !authStatus.configured;
    const trimmedUser = loginUsername.trim();
    const trimmedPass = loginPassword.trim();

    if (!trimmedUser || !trimmedPass) {
      setAuthError('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');
      return;
    }

    if (isSetupMode && trimmedPass !== confirmPassword.trim()) {
      setAuthError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const endpoint = isSetupMode ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: trimmedUser,
          password: trimmedPass,
        }),
      });
      const data = (await res.json()) as {
        token?: string;
        username?: string;
        error?: string;
      };

      if (!res.ok || !data.token) {
        if (res.status === 409 && isSetupMode) {
          setAuthStatus({
            configured: true,
            authenticated: false,
            username: null,
          });
        }
        setAuthError(
          data.error || 'Đăng nhập không thành công. Vui lòng thử lại.',
        );
        return;
      }

      setLoginPassword('');
      setConfirmPassword('');
      setAuthStatus({
        configured: true,
        authenticated: true,
        username: data.username ?? trimmedUser,
      });
      onAdminTokenChange(data.token);
    } catch {
      setAuthError('Lỗi kết nối máy chủ. Vui lòng thử lại.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (adminToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      } catch {
        // Ignore network errors during logout
      }
    }
    onAdminTokenChange(null);
    setAuthStatus((prev) => ({
      configured: prev?.configured ?? true,
      authenticated: false,
      username: null,
    }));
  };

  const persistGuests = (next: SavedGuest[]) => {
    setGuests(next);
    try {
      window.localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setMessage('');
    setDate(DEFAULT_SCHEDULE.date);
    setStartTime(DEFAULT_SCHEDULE.startTime);
    setEndTime(DEFAULT_SCHEDULE.endTime);
    setScheduleNote('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanedName = name.trim();
    if (!cleanedName) return;

    const nowLabel = new Date().toLocaleDateString('vi-VN');
    if (editingId) {
      const updated = guests.map((g) =>
        g.id === editingId
          ? {
              ...g,
              name: cleanedName,
              message: message.trim(),
              date,
              startTime,
              endTime,
              scheduleNote: scheduleNote.trim(),
              updatedAt: nowLabel,
            }
          : g,
      );
      persistGuests(updated);
    } else {
      const newGuest: SavedGuest = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: cleanedName,
        message: message.trim(),
        date,
        startTime,
        endTime,
        scheduleNote: scheduleNote.trim(),
        updatedAt: nowLabel,
      };
      persistGuests([newGuest, ...guests]);
    }

    resetForm();
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 2200);
  };

  const handleEdit = (guest: SavedGuest) => {
    setEditingId(guest.id);
    setName(guest.name);
    setMessage(guest.message);
    setDate(guest.date);
    setStartTime(guest.startTime);
    setEndTime(guest.endTime);
    setScheduleNote(guest.scheduleNote ?? '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id: string) => {
    persistGuests(guests.filter((g) => g.id !== id));
    if (editingId === id) {
      resetForm();
    }
  };

  const handleCopyLink = async (guest: SavedGuest) => {
    const url = buildGuestInviteUrl(guest);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(guest.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  const isAuthenticated = authStatus?.authenticated === true;
  const isSetupMode = authStatus !== null && !authStatus.configured;

  return (
    <div className="coquette-stripes min-h-dvh w-full">
      <header className="sticky top-0 z-30 border-b-2 border-dotted border-[#d29eae] bg-white/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-script text-2xl font-bold whitespace-nowrap shrink-0 text-[#5a1a33] sm:text-3xl">
              {INVITATION.host}
            </span>
            <span aria-hidden="true" className="text-[#cfa4b2]">
              ·
            </span>
            <span className="truncate text-xs font-bold text-[#8c5a6b] sm:text-sm">
              Quản trị
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#d6a2b1] bg-[#fdf3f6] px-3 py-2 text-xs font-semibold whitespace-nowrap text-[#5a1a33] transition-colors hover:bg-[#f8e4ea] sm:text-sm"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                Đăng xuất
              </button>
            )}

            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#5a1a33] px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-white transition-colors duration-150 hover:bg-[#732344] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5a1a33] sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              Về trang thiệp
            </button>
          </div>
        </div>
      </header>

      {authLoading ? (
        <main className="mx-auto flex max-w-md items-center justify-center px-4 py-20">
          <div className="stationery-box w-full rounded-[24px] p-2">
            <div className="stationery-box-inner rounded-[17px] bg-white px-6 py-10 text-center">
              <p className="text-sm font-bold text-[#7e4c5c]">
                Đang kiểm tra phiên đăng nhập...
              </p>
            </div>
          </div>
        </main>
      ) : !isAuthenticated ? (
        <main className="mx-auto max-w-md px-4 py-10 sm:py-14">
          <div className="relative pt-8">
            <div className="pointer-events-none absolute top-0 left-1/2 z-20 -translate-x-1/2">
              <SatinRibbonBow className="h-20 w-44" />
            </div>

            <section
              aria-label={
                isSetupMode
                  ? 'Thiết lập tài khoản quản trị lần đầu'
                  : 'Đăng nhập quản trị'
              }
              className="stationery-box rounded-[26px] p-2.5"
            >
              <div className="stationery-box-inner rounded-[19px] bg-white px-5 pb-7 pt-12 sm:px-7">
                <div className="text-center">
                  <div className="mx-auto mb-2 inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#e6cad3] bg-[#fdf4f7] text-[#5a1a33]">
                    <Lock className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h1 className="font-script text-4xl font-bold text-[#5a1a33]">
                    {isSetupMode
                      ? 'Kích hoạt tài khoản Admin'
                      : 'Đăng nhập Admin'}
                  </h1>
                  <p className="mt-1.5 text-xs font-semibold leading-relaxed text-[#8c5a6b]">
                    {isSetupMode
                      ? 'Nhập số điện thoại người gửi làm tên đăng nhập và mật khẩu để kích hoạt quyền quản trị lần đầu.'
                      : 'Nhập tên đăng nhập và mật khẩu (số điện thoại người gửi) để quản lý khách mời.'}
                  </p>
                </div>

                <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="admin-login-username"
                      className="mb-1.5 block text-xs font-bold text-[#7e4c5c]"
                    >
                      Tên đăng nhập
                    </label>
                    <input
                      id="admin-login-username"
                      type="text"
                      autoComplete="username"
                      required
                      maxLength={60}
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      placeholder="Nhập số điện thoại người gửi..."
                      className="min-h-11 w-full rounded-xl border border-[#dfc0ca] bg-[#fdf8fa] px-3.5 py-2 text-sm font-semibold text-[#5a1a33] placeholder:text-[#b78f9c] focus:border-[#a9677b] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-login-password"
                      className="mb-1.5 block text-xs font-bold text-[#7e4c5c]"
                    >
                      Mật khẩu
                    </label>
                    <div className="relative">
                      <input
                        id="admin-login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={
                          isSetupMode ? 'new-password' : 'current-password'
                        }
                        required
                        maxLength={100}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Nhập mật khẩu..."
                        className="min-h-11 w-full rounded-xl border border-[#dfc0ca] bg-[#fdf8fa] py-2 pl-3.5 pr-11 text-sm font-semibold text-[#5a1a33] placeholder:text-[#b78f9c] focus:border-[#a9677b] focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
                        }
                        className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#9c697a] hover:bg-[#f9ecf0] hover:text-[#5a1a33]"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isSetupMode && (
                    <div>
                      <label
                        htmlFor="admin-confirm-password"
                        className="mb-1.5 block text-xs font-bold text-[#7e4c5c]"
                      >
                        Nhập lại mật khẩu
                      </label>
                      <input
                        id="admin-confirm-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        maxLength={100}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Nhập lại mật khẩu để xác nhận..."
                        className="min-h-11 w-full rounded-xl border border-[#dfc0ca] bg-[#fdf8fa] px-3.5 py-2 text-sm font-semibold text-[#5a1a33] placeholder:text-[#b78f9c] focus:border-[#a9677b] focus:bg-white focus:outline-none"
                      />
                    </div>
                  )}

                  {authError && (
                    <p
                      role="alert"
                      className="rounded-xl border border-[#e6b3c0] bg-[#fff1f4] px-3.5 py-2.5 text-xs font-bold text-[#8a1c3a]"
                    >
                      {authError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#5a1a33] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#732344] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Lock className="h-4 w-4 shrink-0" />
                    {authSubmitting
                      ? 'Đang xử lý...'
                      : isSetupMode
                        ? 'Kích hoạt & Đăng nhập'
                        : 'Đăng nhập'}
                  </button>
                </form>
              </div>
            </section>
          </div>
        </main>
      ) : (
        <main className="mx-auto max-w-5xl space-y-7 px-4 py-8 sm:px-8 sm:py-10">
          <div className="relative pt-8">
            <div className="pointer-events-none absolute top-0 left-1/2 z-20 -translate-x-1/2">
              <SatinRibbonBow className="h-20 w-44" />
            </div>

            <section
              aria-label="Tạo thiệp mời riêng cho khách"
              className="stationery-box rounded-[26px] p-2.5"
            >
              <div className="stationery-box-inner rounded-[19px] bg-white px-5 pb-6 pt-12 sm:px-8 sm:pb-8">
                <div className="text-center">
                  <h1 className="font-script text-4xl font-bold text-[#5a1a33] sm:text-5xl">
                    Quản lý khách mời &amp; Tâm tư
                  </h1>
                  <p className="mt-1 text-sm font-semibold text-[#8c5a6b]">
                    Ghi tên từng người, gửi đôi lời tâm tư và điều chỉnh giờ hẹn
                    riêng để tạo link mời.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                    <div className="md:col-span-5">
                      <label
                        htmlFor="admin-guest-name"
                        className="mb-1.5 block text-xs font-bold text-[#7e4c5c]"
                      >
                        Tên khách mời *
                      </label>
                      <input
                        id="admin-guest-name"
                        type="text"
                        required
                        maxLength={50}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ví dụ: Nguyễn Văn A..."
                        className="min-h-11 w-full rounded-xl border border-[#dfc0ca] bg-[#fdf8fa] px-3.5 py-2 text-sm font-semibold text-[#5a1a33] placeholder:text-[#b78f9c] focus:border-[#a9677b] focus:bg-white focus:outline-none"
                      />
                      <p className="mt-1.5 text-xs font-medium text-[#8c5a6b]">
                        Hiển thị trên thiệp:{' '}
                        <span className="font-bold text-[#5a1a33]">
                          Thân mời {name.trim() || 'Nguyễn Văn A'}
                        </span>
                      </p>
                    </div>

                    <div className="md:col-span-7">
                      <label
                        htmlFor="admin-schedule-note"
                        className="mb-1.5 block text-xs font-bold text-[#7e4c5c]"
                      >
                        Ghi chú lịch hẹn cho khách (tuỳ chọn)
                      </label>
                      <input
                        id="admin-schedule-note"
                        type="text"
                        maxLength={140}
                        value={scheduleNote}
                        onChange={(e) => setScheduleNote(e.target.value)}
                        placeholder="Ví dụ: Hẹn cậu ở sân trường lúc 9h30 chụp riêng nhé"
                        className="min-h-11 w-full rounded-xl border border-[#dfc0ca] bg-[#fdf8fa] px-3.5 py-2 text-sm font-semibold text-[#5a1a33] placeholder:text-[#b78f9c] focus:border-[#a9677b] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-guest-message"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#7e4c5c]"
                    >
                      <Heart
                        className="h-3.5 w-3.5 text-[#c68e9e]"
                        aria-hidden="true"
                      />
                      Tâm tư dành cho khách mời
                    </label>
                    <textarea
                      id="admin-guest-message"
                      rows={4}
                      maxLength={600}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Viết những dòng tâm tư, kỷ niệm cấp 3 hoặc lời nhắn riêng gửi tới khách mời này..."
                      className="w-full rounded-xl border border-[#dfc0ca] bg-[#fdf8fa] px-3.5 py-2.5 text-sm font-medium leading-relaxed text-[#5a1a33] placeholder:text-[#b78f9c] focus:border-[#a9677b] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="rounded-2xl border border-dotted border-[#dfc0ca] bg-[#fdf8fa] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5a1a33]">
                        <Clock
                          className="h-4 w-4 text-[#c68e9e]"
                          aria-hidden="true"
                        />
                        Điều chỉnh lịch hẹn gợi ý cho người này
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {ADMIN_QUICK_SLOTS.map((slot) => {
                          const active =
                            date === DEFAULT_SCHEDULE.date &&
                            startTime === slot.startTime &&
                            endTime === slot.endTime;
                          return (
                            <button
                              key={slot.label}
                              type="button"
                              onClick={() => {
                                setDate(DEFAULT_SCHEDULE.date);
                                setStartTime(slot.startTime);
                                setEndTime(slot.endTime);
                              }}
                              className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold whitespace-nowrap transition-colors ${
                                active
                                  ? 'border-[#5a1a33] bg-[#5a1a33] text-white'
                                  : 'border-[#e4cbd4] bg-white text-[#7e4c5c] hover:border-[#c68e9e] hover:text-[#5a1a33]'
                              }`}
                            >
                              {slot.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="admin-date"
                          className="mb-1 block text-xs font-bold text-[#7e4c5c]"
                        >
                          Ngày hẹn
                        </label>
                        <input
                          id="admin-date"
                          type="date"
                          value={date}
                          onChange={(e) =>
                            setDate(e.target.value || DEFAULT_SCHEDULE.date)
                          }
                          className="min-h-10 w-full rounded-xl border border-[#dfc0ca] bg-white px-3 py-1.5 text-xs font-bold tabular-nums text-[#5a1a33] focus:border-[#a9677b] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="admin-start"
                          className="mb-1 block text-xs font-bold text-[#7e4c5c]"
                        >
                          Từ giờ
                        </label>
                        <input
                          id="admin-start"
                          type="time"
                          value={startTime}
                          onChange={(e) =>
                            setStartTime(
                              e.target.value || DEFAULT_SCHEDULE.startTime,
                            )
                          }
                          className="min-h-10 w-full rounded-xl border border-[#dfc0ca] bg-white px-3 py-1.5 text-xs font-bold tabular-nums text-[#5a1a33] focus:border-[#a9677b] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="admin-end"
                          className="mb-1 block text-xs font-bold text-[#7e4c5c]"
                        >
                          Đến giờ
                        </label>
                        <input
                          id="admin-end"
                          type="time"
                          value={endTime}
                          onChange={(e) =>
                            setEndTime(
                              e.target.value || DEFAULT_SCHEDULE.endTime,
                            )
                          }
                          className="min-h-10 w-full rounded-xl border border-[#dfc0ca] bg-white px-3 py-1.5 text-xs font-bold tabular-nums text-[#5a1a33] focus:border-[#a9677b] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#5a1a33] px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-white transition-colors duration-150 hover:bg-[#732344] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5a1a33]"
                    >
                      {savedFeedback ? (
                        <>
                          <Check className="h-4 w-4 shrink-0" />
                          Đã lưu khách mời
                        </>
                      ) : editingId ? (
                        <>
                          <Check className="h-4 w-4 shrink-0" />
                          Cập nhật khách mời
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4 shrink-0" />
                          Lưu &amp; Tạo link mời
                        </>
                      )}
                    </button>

                    {name.trim() && (
                      <button
                        type="button"
                        onClick={() =>
                          onPreviewGuest({
                            name: name.trim(),
                            message: message.trim(),
                            date,
                            startTime,
                            endTime,
                            scheduleNote: scheduleNote.trim(),
                          })
                        }
                        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#c7defa] bg-[#f1f7ff] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-[#5a1a33] transition-colors hover:bg-[#e3effe]"
                      >
                        <Eye className="h-4 w-4 shrink-0" />
                        Xem thử ngay
                      </button>
                    )}

                    {editingId && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-[#dfc0ca] bg-white px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-[#7e4c5c] transition-colors hover:text-[#5a1a33]"
                      >
                        Huỷ chỉnh sửa
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </section>
          </div>

          <section
            aria-label="Danh sách khách mời đã tạo"
            className="stationery-box rounded-[24px] p-2"
          >
            <div className="stationery-box-inner rounded-[17px] bg-white p-5 sm:p-7">
              <div className="flex items-center justify-between gap-2 border-b border-dotted border-[#dfc0ca] pb-3">
                <div className="flex items-center gap-2">
                  <Users
                    className="h-5 w-5 text-[#c68e9e]"
                    aria-hidden="true"
                  />
                  <h2 className="font-script text-3xl font-bold text-[#5a1a33]">
                    Danh sách khách mời
                  </h2>
                </div>
                <span className="text-xs font-bold tabular-nums text-[#8c5a6b]">
                  {guests.length} khách
                </span>
              </div>

              {guests.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm font-bold text-[#5a1a33]">
                    Chưa có khách mời nào trong danh sách.
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#8c5a6b]">
                    Điền tên khách mời và đôi lời tâm tư ở khung phía trên để
                    tạo đường dẫn thiệp riêng cho từng người.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 divide-y divide-dotted divide-[#e5c9d2]">
                  {guests.map((guest) => (
                    <li
                      key={guest.id}
                      className="flex flex-col justify-between gap-4 py-4 first:pt-1 last:pb-1 md:flex-row md:items-center"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#8c5a6b]">
                          <span className="text-base font-bold text-[#5a1a33]">
                            {guest.name}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold tabular-nums">
                            {guest.startTime} – {guest.endTime},{' '}
                            {formatVietnameseDate(guest.date)}
                          </span>
                        </div>

                        {guest.message ? (
                          <p className="mt-1 line-clamp-2 text-sm font-medium text-[#6e3b4d]">
                            &ldquo;{guest.message}&rdquo;
                          </p>
                        ) : (
                          <p className="mt-1 text-xs italic text-[#a87e8c]">
                            Chưa viết tâm tư riêng
                          </p>
                        )}

                        {guest.scheduleNote && (
                          <p className="mt-1 text-xs font-semibold text-[#916071]">
                            Ghi chú hẹn: {guest.scheduleNote}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyLink(guest)}
                          className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#5a1a33] px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#732344]"
                        >
                          {copiedId === guest.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 shrink-0" />
                              Đã chép link
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 shrink-0" />
                              Chép link mời
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onPreviewGuest(guest)}
                          className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#d6a2b1] bg-[#fdf3f6] px-3 py-2 text-xs font-semibold whitespace-nowrap text-[#5a1a33] transition-colors hover:bg-[#f8e4ea]"
                        >
                          <Eye className="h-3.5 w-3.5 shrink-0" />
                          Xem thiệp
                        </button>

                        <button
                          type="button"
                          onClick={() => handleEdit(guest)}
                          aria-label={`Chỉnh sửa khách mời ${guest.name}`}
                          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#e3cbd3] bg-white text-[#7e4c5c] transition-colors hover:border-[#c68e9e] hover:text-[#5a1a33]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(guest.id)}
                          aria-label={`Xóa khách mời ${guest.name}`}
                          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#e3cbd3] bg-white text-[#a87a89] transition-colors hover:border-[#c68e9e] hover:bg-[#fdf3f6] hover:text-[#5a1a33]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </main>
      )}
    </div>
  );
}
