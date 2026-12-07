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
      {/* Popup welcome saat berhasil login */}
      <AnimatePresence>
        {welcome && (
          <motion.div
            key={`welcome-${welcome.triggeredAt}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed inset-0 z-[130] flex items-center justify-center bg-[#081427]/45 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="welcome-greeting-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 290, damping: 25 }}
              className="relative w-full max-w-[666px] overflow-hidden rounded-[28px] border border-white/80 bg-[#fffdf5]/85 text-[#1A284F] shadow-[0_30px_90px_-20px_rgba(4,15,35,0.35),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-2xl"
            >
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/80 via-[#fffdf5]/50 to-[#f7f1df]/60" />
              <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-10 h-60 w-60 rounded-full bg-white/50 blur-3xl" />
              <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-10 h-60 w-60 rounded-full bg-[#f5ead1]/40 blur-3xl" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent" />

              <div className="relative px-6 sm:px-8 pt-7 pb-6 flex flex-col gap-5">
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
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/60 border border-sky-200/70 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-sky-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                        <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                        One Performance System
                      </span>
                      <h3 id="welcome-greeting-title" className="mt-2 text-lg sm:text-xl font-bold text-[#1A284F] leading-snug">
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
                    className="rounded-full border border-slate-200/80 bg-white/60 p-1.5 text-slate-600 hover:bg-white hover:text-[#1A284F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 transition-colors cursor-pointer shrink-0"
                    aria-label="Tutup"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="rounded-2xl border border-white/80 bg-white/50 px-5 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-md">
                  <p className="text-sm text-slate-700 leading-relaxed">
                    Setiap peran punya arti, setiap kontribusi saling melengkapi. Mari mulai dengan semangat, karena keberhasilan kita adalah hasil kerja bersama.
                  </p>
                </div>

                {/* Loading bar 10 detik (tanpa ungu / pink) */}
                <div className="space-y-1.5 pt-1">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                    <motion.div
                      initial={{ width: "100%" }}
                      animate={{ width: "0%" }}
                      transition={{ duration: WELCOME_AUTO_CLOSE_MS / 1000, ease: "linear" }}
                      className="h-full rounded-full bg-gradient-to-r from-amber-300 via-sky-400 to-emerald-400"
                    />
                  </div>
                  <p className="text-[10px] font-medium text-slate-600 text-right">
                    Menutup otomatis dalam 10 detik…
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Popup terima kasih saat logout */}
      <AnimatePresence>
        {logoutToast && !welcome && (
          <motion.div
            key={`logout-${logoutToast.triggeredAt}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed inset-0 z-[130] flex items-center justify-center bg-[#081427]/45 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-greeting-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 290, damping: 25 }}
              className="relative w-full max-w-[666px] overflow-hidden rounded-[28px] border border-white/80 bg-[#fffdf5]/85 text-[#1A284F] shadow-[0_30px_90px_-20px_rgba(4,15,35,0.35),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-2xl"
            >
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/80 via-[#fffdf5]/50 to-[#f7f1df]/60" />
              <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-10 h-60 w-60 rounded-full bg-white/50 blur-3xl" />
              <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-10 h-60 w-60 rounded-full bg-[#f5ead1]/40 blur-3xl" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent" />

              <div className="relative px-6 sm:px-8 pt-7 pb-6 flex flex-col gap-5">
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
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/60 border border-emerald-200/70 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        Sesi Selesai
                      </span>
                      <h3 id="logout-greeting-title" className="mt-2 text-lg sm:text-xl font-bold text-[#1A284F] leading-snug">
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
                    className="rounded-full border border-slate-200/80 bg-white/60 p-1.5 text-slate-600 hover:bg-white hover:text-[#1A284F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 transition-colors cursor-pointer shrink-0"
                    aria-label="Tutup"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="rounded-2xl border border-white/80 bg-white/50 px-5 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-md">
                  <p className="text-sm text-slate-700 leading-relaxed">
                    Satu langkah telah kita selesaikan, satu proses telah kita lalui. Semoga apa yang kita kerjakan hari ini membawa kebaikan bagi kita semua. Selamat melanjutkan aktivitas!
                  </p>
                </div>

                {/* Loading bar 5 detik (tanpa ungu / pink) */}
                <div className="space-y-1.5 pt-1">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                    <motion.div
                      initial={{ width: "100%" }}
                      animate={{ width: "0%" }}
                      transition={{ duration: LOGOUT_AUTO_CLOSE_MS / 1000, ease: "linear" }}
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300"
                    />
                  </div>
                  <p className="text-[10px] font-medium text-slate-600 text-right">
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
