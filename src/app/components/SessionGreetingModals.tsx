import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Award, CheckCircle2, Moon, Sparkles, Sun, Sunrise, Sunset, X } from "lucide-react";
import { getUserProfilePhoto, PROFILE_PHOTO_EVENT } from "../store/profileStore";

export const WELCOME_GREETING_KEY = "pa_welcome_login_pending_v1";
export const LOGOUT_GREETING_KEY = "pa_logout_thankyou_pending_v1";
export const SESSION_GREETING_EVENT = "pa-session-greeting-updated";

export const WELCOME_AUTO_CLOSE_MS = 10000;
export const LOGOUT_AUTO_CLOSE_MS = 5000;

export interface WelcomeGreetingPayload {
  employeeId: string;
  name: string;
  loginAt: number;
  triggeredAt: number;
}

export interface LogoutGreetingPayload {
  triggeredAt: number;
  employeeId?: string;
  name?: string;
  photoUrl?: string;
}

function readWelcomePayload(): WelcomeGreetingPayload | null {
  try {
    const raw = sessionStorage.getItem(WELCOME_GREETING_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WelcomeGreetingPayload;
    if (!parsed || typeof parsed !== "object" || !parsed.name) return null;
    if (Date.now() - Number(parsed.triggeredAt || 0) > WELCOME_AUTO_CLOSE_MS + 1500) {
      sessionStorage.removeItem(WELCOME_GREETING_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function readLogoutPayload(): LogoutGreetingPayload | null {
  try {
    const raw = sessionStorage.getItem(LOGOUT_GREETING_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LogoutGreetingPayload;
    if (!parsed || typeof parsed !== "object") return null;
    if (Date.now() - Number(parsed.triggeredAt || 0) > LOGOUT_AUTO_CLOSE_MS + 1500) {
      sessionStorage.removeItem(LOGOUT_GREETING_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function isWelcomeGreetingActive(): boolean {
  return readWelcomePayload() !== null;
}

export function clearWelcomeGreeting(): void {
  try {
    sessionStorage.removeItem(WELCOME_GREETING_KEY);
  } catch {
    // ignore
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SESSION_GREETING_EVENT));
  }
}

export function clearLogoutGreeting(): void {
  try {
    sessionStorage.removeItem(LOGOUT_GREETING_KEY);
  } catch {
    // ignore
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SESSION_GREETING_EVENT));
  }
}

function resolveTimeOfDayGreeting(): {
  period: "Pagi" | "Siang" | "Sore" | "Malam";
  Icon: React.ElementType;
  iconWrapCls: string;
  iconColorCls: string;
} {
  const h = new Date().getHours();
  const m = new Date().getMinutes();
  const totalMin = h * 60 + m;
  if (totalMin >= 4 * 60 && totalMin < 11 * 60) {
    return {
      period: "Pagi",
      Icon: Sunrise,
      iconWrapCls: "from-amber-400 via-orange-400 to-sky-500 shadow-amber-400/30 ring-2 ring-amber-200/70",
      iconColorCls: "text-white",
    };
  }
  if (totalMin >= 11 * 60 && totalMin < 15 * 60) {
    return {
      period: "Siang",
      Icon: Sun,
      iconWrapCls: "from-amber-400 via-yellow-500 to-teal-500 shadow-amber-400/30 ring-2 ring-amber-200/70",
      iconColorCls: "text-white",
    };
  }
  if (totalMin >= 15 * 60 && totalMin < 18 * 60 + 30) {
    return {
      period: "Sore",
      Icon: Sunset,
      iconWrapCls: "from-orange-400 via-amber-500 to-teal-600 shadow-orange-400/30 ring-2 ring-amber-200/65",
      iconColorCls: "text-white",
    };
  }
  return {
    period: "Malam",
    Icon: Moon,
    iconWrapCls: "from-sky-400 via-cyan-500 to-teal-600 shadow-sky-400/30 ring-2 ring-sky-200/70",
    iconColorCls: "text-amber-100",
  };
}

export function SessionGreetingModals() {
  const [welcome, setWelcome] = useState<WelcomeGreetingPayload | null>(() => readWelcomePayload());
  const [logoutToast, setLogoutToast] = useState<LogoutGreetingPayload | null>(() => readLogoutPayload());
  const [, setPhotoTick] = useState(0);

  useEffect(() => {
    const sync = () => {
      setWelcome(readWelcomePayload());
      setLogoutToast(readLogoutPayload());
    };
    const bumpPhoto = () => setPhotoTick((v) => v + 1);
    window.addEventListener(SESSION_GREETING_EVENT, sync);
    window.addEventListener("pa-auth-updated", sync);
    window.addEventListener(PROFILE_PHOTO_EVENT, bumpPhoto);
    window.addEventListener("pa-db-hydrated", bumpPhoto);
    return () => {
      window.removeEventListener(SESSION_GREETING_EVENT, sync);
      window.removeEventListener("pa-auth-updated", sync);
      window.removeEventListener(PROFILE_PHOTO_EVENT, bumpPhoto);
      window.removeEventListener("pa-db-hydrated", bumpPhoto);
    };
  }, []);

  useEffect(() => {
    if (!welcome) return;
    const elapsed = Math.max(0, Date.now() - welcome.triggeredAt);
    const remain = Math.max(120, WELCOME_AUTO_CLOSE_MS - elapsed);
    const timer = window.setTimeout(() => {
      clearWelcomeGreeting();
      setWelcome(null);
    }, remain);
    return () => window.clearTimeout(timer);
  }, [welcome]);

  useEffect(() => {
    if (!logoutToast) return;
    const elapsed = Math.max(0, Date.now() - logoutToast.triggeredAt);
    const remain = Math.max(120, LOGOUT_AUTO_CLOSE_MS - elapsed);
    const timer = window.setTimeout(() => {
      clearLogoutGreeting();
      setLogoutToast(null);
    }, remain);
    return () => window.clearTimeout(timer);
  }, [logoutToast]);

  const tod = resolveTimeOfDayGreeting();
  const TodIcon = tod.Icon;
  const welcomePhotoUrl = welcome?.employeeId ? getUserProfilePhoto(welcome.employeeId) : undefined;
  const logoutPhotoUrl =
    logoutToast?.photoUrl || (logoutToast?.employeeId ? getUserProfilePhoto(logoutToast.employeeId) : undefined);

  return (
    <>
      {/* Popup Welcome Saat Berhasil Login (Auto-Close 10 Detik, Lebar +30%, Biru Dongker Gradasi) */}
      <AnimatePresence>
        {welcome && (
          <motion.div
            key={`welcome-${welcome.triggeredAt}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed inset-0 z-[130] flex items-center justify-center bg-[#060E1F]/55 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 290, damping: 25 }}
              className="relative w-full max-w-[666px] overflow-hidden rounded-3xl border border-sky-400/30 bg-gradient-to-br from-[#0B1630] via-[#15254D] to-[#213B73] text-white shadow-2xl shadow-[#081024]/60"
            >
              {/* Corporate navy ambient glow (tanpa ungu / pink) */}
              <div className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-gradient-to-br from-sky-400/30 via-teal-400/20 to-transparent blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-gradient-to-tr from-amber-400/25 via-emerald-400/15 to-transparent blur-3xl" />

              <div className="relative px-8 pt-7 pb-6 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {welcomePhotoUrl ? (
                      <div className="relative h-16 w-16 shrink-0 rounded-full p-0.5 bg-gradient-to-br from-amber-300 via-sky-300 to-teal-300 shadow-lg shadow-sky-950/50">
                        <img
                          src={welcomePhotoUrl}
                          alt={welcome.name}
                          className="h-full w-full rounded-full object-cover bg-[#1A284F]"
                        />
                      </div>
                    ) : (
                      <div
                        className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${tod.iconWrapCls} shadow-lg`}
                      >
                        <TodIcon className={`h-8 w-8 ${tod.iconColorCls}`} />
                      </div>
                    )}
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-400/15 border border-sky-300/35 px-3 py-0.5 text-[11px] font-bold text-sky-200">
                        <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                        One Performance System
                      </span>
                      <h3 className="mt-1.5 text-lg sm:text-xl font-bold text-white leading-snug">
                        Selamat {tod.period} {welcome.name}, Selamat Datang di One Performance!
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      clearWelcomeGreeting();
                      setWelcome(null);
                    }}
                    className="rounded-full p-1.5 text-sky-200/75 hover:bg-white/15 hover:text-white transition-colors cursor-pointer shrink-0"
                    aria-label="Tutup"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-xs px-5 py-4 shadow-inner">
                  <p className="text-sm text-sky-50/95 leading-relaxed">
                    Setiap peran punya arti, setiap kontribusi saling melengkapi. Mari mulai dengan semangat, karena keberhasilan kita adalah hasil kerja bersama.
                  </p>
                </div>

                {/* Loading bar 10 detik (tanpa ungu / pink) */}
                <div className="space-y-1.5 pt-1">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                    <motion.div
                      initial={{ width: "100%" }}
                      animate={{ width: "0%" }}
                      transition={{ duration: WELCOME_AUTO_CLOSE_MS / 1000, ease: "linear" }}
                      className="h-full rounded-full bg-gradient-to-r from-amber-300 via-sky-400 to-emerald-400"
                    />
                  </div>
                  <p className="text-[10px] font-medium text-sky-200/75 text-right">
                    Menutup otomatis dalam 10 detik…
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Popup Terima Kasih Saat Logout (Auto-Close 5 Detik, Lebar +30%, Biru Dongker Gradasi) */}
      <AnimatePresence>
        {logoutToast && !welcome && (
          <motion.div
            key={`logout-${logoutToast.triggeredAt}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed inset-0 z-[130] flex items-center justify-center bg-[#060E1F]/55 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 290, damping: 25 }}
              className="relative w-full max-w-[666px] overflow-hidden rounded-3xl border border-teal-400/30 bg-gradient-to-br from-[#0B1630] via-[#15254D] to-[#1E3B68] text-white shadow-2xl shadow-[#081024]/60"
            >
              {/* Corporate navy ambient glow (tanpa ungu / pink) */}
              <div className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-gradient-to-br from-teal-400/30 via-sky-400/20 to-transparent blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-gradient-to-tr from-amber-400/25 via-emerald-400/15 to-transparent blur-3xl" />

              <div className="relative px-8 pt-7 pb-6 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {logoutPhotoUrl ? (
                      <div className="relative h-16 w-16 shrink-0 rounded-full p-0.5 bg-gradient-to-br from-emerald-300 via-teal-300 to-amber-300 shadow-lg shadow-sky-950/50">
                        <img
                          src={logoutPhotoUrl}
                          alt={logoutToast.name || "User"}
                          className="h-full w-full rounded-full object-cover bg-[#1A284F]"
                        />
                      </div>
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 via-teal-500 to-sky-600 text-white ring-2 ring-emerald-200/70 shadow-lg shadow-teal-500/30">
                        <Award className="h-8 w-8 text-amber-100" />
                      </div>
                    )}
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 border border-emerald-300/35 px-3 py-0.5 text-[11px] font-bold text-emerald-200">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                        Sesi Selesai
                      </span>
                      <h3 className="mt-1.5 text-lg sm:text-xl font-bold text-white leading-snug">
                        Terima Kasih{logoutToast.name ? ` ${logoutToast.name},` : ""} Telah Menggunakan One Performance!
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      clearLogoutGreeting();
                      setLogoutToast(null);
                    }}
                    className="rounded-full p-1.5 text-sky-200/75 hover:bg-white/15 hover:text-white transition-colors cursor-pointer shrink-0"
                    aria-label="Tutup"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-xs px-5 py-4 shadow-inner">
                  <p className="text-sm text-sky-50/95 leading-relaxed">
                    Satu langkah telah kita selesaikan, satu proses telah kita lalui. Semoga apa yang kita kerjakan hari ini membawa kebaikan bagi kita semua. Selamat melanjutkan aktivitas!
                  </p>
                </div>

                {/* Loading bar 5 detik (tanpa ungu / pink) */}
                <div className="space-y-1.5 pt-1">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                    <motion.div
                      initial={{ width: "100%" }}
                      animate={{ width: "0%" }}
                      transition={{ duration: LOGOUT_AUTO_CLOSE_MS / 1000, ease: "linear" }}
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300"
                    />
                  </div>
                  <p className="text-[10px] font-medium text-sky-200/75 text-right">
                    Menutup otomatis dalam 5 detik…
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
