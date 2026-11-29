import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Award, CheckCircle2, Moon, Sparkles, Sun, Sunrise, Sunset, X } from "lucide-react";

export const WELCOME_GREETING_KEY = "pa_welcome_login_pending_v1";
export const LOGOUT_GREETING_KEY = "pa_logout_thankyou_pending_v1";
export const SESSION_GREETING_EVENT = "pa-session-greeting-updated";

const AUTO_CLOSE_MS = 5000;

export interface WelcomeGreetingPayload {
  employeeId: string;
  name: string;
  loginAt: number;
  triggeredAt: number;
}

export interface LogoutGreetingPayload {
  triggeredAt: number;
}

function readWelcomePayload(): WelcomeGreetingPayload | null {
  try {
    const raw = sessionStorage.getItem(WELCOME_GREETING_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WelcomeGreetingPayload;
    if (!parsed || typeof parsed !== "object" || !parsed.name) return null;
    if (Date.now() - Number(parsed.triggeredAt || 0) > AUTO_CLOSE_MS + 1500) {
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
    if (Date.now() - Number(parsed.triggeredAt || 0) > AUTO_CLOSE_MS + 1500) {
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
} {
  const h = new Date().getHours();
  const m = new Date().getMinutes();
  const totalMin = h * 60 + m;
  if (totalMin >= 4 * 60 && totalMin < 11 * 60) {
    return {
      period: "Pagi",
      Icon: Sunrise,
      iconWrapCls: "from-sky-500 to-teal-600 shadow-sky-500/25",
    };
  }
  if (totalMin >= 11 * 60 && totalMin < 15 * 60) {
    return {
      period: "Siang",
      Icon: Sun,
      iconWrapCls: "from-amber-500 to-teal-600 shadow-amber-500/25",
    };
  }
  if (totalMin >= 15 * 60 && totalMin < 18 * 60 + 30) {
    return {
      period: "Sore",
      Icon: Sunset,
      iconWrapCls: "from-teal-600 to-[#1A284F] shadow-teal-600/25",
    };
  }
  return {
    period: "Malam",
    Icon: Moon,
    iconWrapCls: "from-[#1A284F] to-sky-700 shadow-[#1A284F]/25",
  };
}

export function SessionGreetingModals() {
  const [welcome, setWelcome] = useState<WelcomeGreetingPayload | null>(() => readWelcomePayload());
  const [logoutToast, setLogoutToast] = useState<LogoutGreetingPayload | null>(() => readLogoutPayload());

  useEffect(() => {
    const sync = () => {
      setWelcome(readWelcomePayload());
      setLogoutToast(readLogoutPayload());
    };
    window.addEventListener(SESSION_GREETING_EVENT, sync);
    window.addEventListener("pa-auth-updated", sync);
    return () => {
      window.removeEventListener(SESSION_GREETING_EVENT, sync);
      window.removeEventListener("pa-auth-updated", sync);
    };
  }, []);

  useEffect(() => {
    if (!welcome) return;
    const elapsed = Math.max(0, Date.now() - welcome.triggeredAt);
    const remain = Math.max(120, AUTO_CLOSE_MS - elapsed);
    const timer = window.setTimeout(() => {
      clearWelcomeGreeting();
      setWelcome(null);
    }, remain);
    return () => window.clearTimeout(timer);
  }, [welcome]);

  useEffect(() => {
    if (!logoutToast) return;
    const elapsed = Math.max(0, Date.now() - logoutToast.triggeredAt);
    const remain = Math.max(120, AUTO_CLOSE_MS - elapsed);
    const timer = window.setTimeout(() => {
      clearLogoutGreeting();
      setLogoutToast(null);
    }, remain);
    return () => window.clearTimeout(timer);
  }, [logoutToast]);

  const tod = resolveTimeOfDayGreeting();
  const TodIcon = tod.Icon;

  return (
    <>
      {/* Popup Welcome Saat Berhasil Login (Auto-Close 5 Detik) */}
      <AnimatePresence>
        {welcome && (
          <motion.div
            key={`welcome-${welcome.triggeredAt}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed inset-0 z-[130] flex items-center justify-center bg-[#0F172A]/45 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 290, damping: 25 }}
              className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-sky-200/80 bg-gradient-to-br from-sky-50/95 via-white to-emerald-50/75 shadow-2xl"
            >
              {/* Soft corporate ambient glow (tanpa ungu / pink) */}
              <div className="pointer-events-none absolute -top-20 -right-16 h-48 w-48 rounded-full bg-gradient-to-br from-sky-300/30 via-teal-300/20 to-transparent blur-2xl" />
              <div className="pointer-events-none absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-gradient-to-tr from-emerald-300/25 via-amber-200/20 to-transparent blur-2xl" />

              <div className="relative px-7 pt-7 pb-6 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${tod.iconWrapCls} text-white shadow-lg`}
                    >
                      <TodIcon className="h-7 w-7" />
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200/80 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
                        <Sparkles className="h-3 w-3 text-teal-600" />
                        One Performance System
                      </span>
                      <h3 className="mt-1.5 text-base sm:text-lg font-bold text-[#1A284F] leading-snug">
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
                    className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer shrink-0"
                    aria-label="Tutup"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="rounded-2xl border border-sky-100 bg-white/85 px-4 py-3.5 shadow-2xs">
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Setiap peran punya arti, setiap kontribusi saling melengkapi. Mari mulai dengan semangat, karena keberhasilan kita adalah hasil kerja bersama.
                  </p>
                </div>

                {/* Soft loading bar 5 detik (tanpa ungu / pink) */}
                <div className="space-y-1.5 pt-1">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
                    <motion.div
                      initial={{ width: "100%" }}
                      animate={{ width: "0%" }}
                      transition={{ duration: AUTO_CLOSE_MS / 1000, ease: "linear" }}
                      className="h-full rounded-full bg-gradient-to-r from-sky-400 via-teal-400 to-emerald-400"
                    />
                  </div>
                  <p className="text-[10px] font-medium text-slate-400 text-right">
                    Menutup otomatis dalam 5 detik…
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Popup Terima Kasih Saat Logout (Auto-Close 5 Detik) */}
      <AnimatePresence>
        {logoutToast && !welcome && (
          <motion.div
            key={`logout-${logoutToast.triggeredAt}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed inset-0 z-[130] flex items-center justify-center bg-[#0F172A]/45 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 290, damping: 25 }}
              className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-teal-200/80 bg-gradient-to-br from-teal-50/90 via-white to-amber-50/60 shadow-2xl"
            >
              {/* Soft corporate ambient glow (tanpa ungu / pink) */}
              <div className="pointer-events-none absolute -top-20 -right-16 h-48 w-48 rounded-full bg-gradient-to-br from-teal-300/30 via-sky-300/20 to-transparent blur-2xl" />
              <div className="pointer-events-none absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-gradient-to-tr from-amber-300/25 via-emerald-200/20 to-transparent blur-2xl" />

              <div className="relative px-7 pt-7 pb-6 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white shadow-lg shadow-teal-600/25">
                      <Award className="h-7 w-7" />
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        Sesi Selesai
                      </span>
                      <h3 className="mt-1.5 text-base sm:text-lg font-bold text-[#1A284F] leading-snug">
                        Terima Kasih Telah Menggunakan One Performance!
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      clearLogoutGreeting();
                      setLogoutToast(null);
                    }}
                    className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer shrink-0"
                    aria-label="Tutup"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="rounded-2xl border border-teal-100 bg-white/85 px-4 py-3.5 shadow-2xs">
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Satu langkah telah kita selesaikan, satu proses telah kita lalui. Semoga apa yang kita kerjakan hari ini membawa kebaikan bagi kita semua. Selamat melanjutkan aktivitas!
                  </p>
                </div>

                {/* Soft loading bar 5 detik (tanpa ungu / pink) */}
                <div className="space-y-1.5 pt-1">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
                    <motion.div
                      initial={{ width: "100%" }}
                      animate={{ width: "0%" }}
                      transition={{ duration: AUTO_CLOSE_MS / 1000, ease: "linear" }}
                      className="h-full rounded-full bg-gradient-to-r from-teal-400 via-sky-400 to-amber-400"
                    />
                  </div>
                  <p className="text-[10px] font-medium text-slate-400 text-right">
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
