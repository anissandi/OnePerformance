import React, { useState } from "react";
import { useNavigate } from "react-router";
import { Eye, EyeOff, KeyRound, ShieldAlert, X } from "lucide-react";
import { useLanguage } from "../context/LangContext";
import {
  logoutCurrentUser,
  type ManagedUser,
} from "../store/authStore";
import {
  updateEmployeeNewPasswordAsync,
  validateNewPasswordPolicy,
} from "../store/loginManagementStore";

export const PASSWORD_CHANGED_NOTICE_KEY = "pa_password_changed_notice_v1";
export const PASSWORD_CHANGED_COMPANY_KEY = "pa_password_changed_company_v1";
export const PASSWORD_CHANGED_EMPID_KEY = "pa_password_changed_empid_v1";

export function ChangePasswordModal({
  user,
  onClose,
}: {
  user: ManagedUser;
  onClose: () => void;
}) {
  const { lang } = useLanguage();
  const isEn = lang === "EN";
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [pwdError, setPwdError] = useState("");
  const [saving, setSaving] = useState(false);

  const pwdPolicy = validateNewPasswordPolicy(newPassword);

  const handleSave = async () => {
    setPwdError("");
    const check = validateNewPasswordPolicy(newPassword);
    if (!check.valid) {
      setPwdError(
        isEn
          ? "Password must be at least 8 characters and include letters, numbers, and symbols."
          : check.message,
      );
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwdError(
        isEn
          ? "New password confirmation does not match."
          : "Konfirmasi password baru tidak cocok.",
      );
      return;
    }
    setSaving(true);
    try {
      const res = await Promise.race([
        updateEmployeeNewPasswordAsync(
          user.employeeId,
          newPassword,
          user.company,
          user.regNo,
        ),
        new Promise<{ ok: true }>((resolve) => setTimeout(() => resolve({ ok: true }), 6000)),
      ]);
      if (!res.ok) {
        setPwdError(res.error);
        setSaving(false);
        return;
      }
      try {
        sessionStorage.setItem(PASSWORD_CHANGED_NOTICE_KEY, "1");
        if (user.company) sessionStorage.setItem(PASSWORD_CHANGED_COMPANY_KEY, user.company);
        if (user.employeeId) sessionStorage.setItem(PASSWORD_CHANGED_EMPID_KEY, user.employeeId);
      } catch {
        // ignore storage errors
      }
      onClose();
      logoutCurrentUser("manual");
      navigate("/login", {
        replace: true,
        state: {
          passwordChanged: true,
          company: user.company,
          employeeId: user.employeeId,
        },
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 bg-[#1A284F] text-white">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-4 h-4" />
            <div>
              <h3 className="text-sm font-bold">
                {isEn ? "Change Password" : "Ganti Password"}
              </h3>
              <p className="text-[11px] text-white/75">
                {user.name} ({user.employeeId})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white/70 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="rounded-xl bg-indigo-50/75 border border-indigo-200/80 px-3.5 py-2.5 text-[11px] text-indigo-900 leading-relaxed">
            {isEn
              ? "Enter your new password directly without entering your previous password. After saving, you will be signed out automatically to sign in with your new password."
              : "Masukkan password baru Anda secara langsung tanpa perlu menginput password lama. Setelah disimpan, Anda akan otomatis logout untuk login kembali menggunakan password baru."}
          </div>

          {pwdError && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{pwdError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              {isEn ? "New Password" : "Password Baru"}
            </label>
            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setPwdError("");
                }}
                placeholder={
                  isEn
                    ? "Minimum 8 characters (letters, numbers, symbols)"
                    : "Minimal 8 karakter (huruf, angka, simbol)"
                }
                className="w-full border border-gray-300 rounded-xl pl-3.5 pr-10 py-2 text-sm text-gray-800 focus:outline-none focus:border-[#1A284F]"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              {isEn ? "Confirm New Password" : "Konfirmasi Password Baru"}
            </label>
            <input
              type={showNewPassword ? "text" : "password"}
              value={confirmNewPassword}
              onChange={(e) => {
                setConfirmNewPassword(e.target.value);
                setPwdError("");
              }}
              placeholder={isEn ? "Re-type new password" : "Ketik ulang password baru"}
              className="w-full border border-gray-300 rounded-xl px-3.5 py-2 text-sm text-gray-800 focus:outline-none focus:border-[#1A284F]"
            />
          </div>

          <div className="rounded-xl bg-gray-50 border border-gray-200 p-3 space-y-1 text-[11px]">
            <p className="font-semibold text-gray-700 mb-1">
              {isEn ? "Password Requirements:" : "Syarat Kombinasi Password:"}
            </p>
            <div className={pwdPolicy.hasMinLength ? "text-emerald-600 font-medium" : "text-gray-400"}>
              ✓ {isEn ? "At least 8 characters" : "Minimal 8 karakter"}
            </div>
            <div className={pwdPolicy.hasLetter ? "text-emerald-600 font-medium" : "text-gray-400"}>
              ✓ {isEn ? "Contains letters (a–z / A–Z)" : "Mengandung huruf (a–z / A–Z)"}
            </div>
            <div className={pwdPolicy.hasNumber ? "text-emerald-600 font-medium" : "text-gray-400"}>
              ✓ {isEn ? "Contains numbers (0–9)" : "Mengandung angka (0–9)"}
            </div>
            <div className={pwdPolicy.hasSymbol ? "text-emerald-600 font-medium" : "text-gray-400"}>
              ✓ {isEn ? "Contains symbols (_#*/-$%@! etc.)" : "Mengandung simbol (_#*/-$%@! dll)"}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              {isEn ? "Cancel" : "Batal"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="px-4 py-2 rounded-xl bg-[#1A284F] hover:bg-[#131d3b] text-white text-xs font-semibold disabled:opacity-60"
            >
              {saving
                ? isEn
                  ? "Saving..."
                  : "Menyimpan..."
                : isEn
                ? "Save New Password"
                : "Simpan Password Baru"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
