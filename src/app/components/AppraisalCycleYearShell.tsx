import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router";
import { Archive, Calendar, CheckCircle2, ChevronDown, ChevronUp, Clock, History, RotateCcw } from "lucide-react";
import {
  AppraisalYearContext,
  type AppraisalYearContextValue,
} from "./appraisalYearContext";
import {
  CYCLE_UPDATED_EVENT,
  getAvailableAppraisalYears,
  loadCycleArchiveSnapshot,
  loadCycleManagementState,
  loadEmployeeCycleArchive,
  refreshCycleArchivesFromBackend,
  type ArchivedEmployeeCycleRecord,
} from "../store/cycleStore";
import {
  canUserAccessEmployeeData,
  isAdminOrHrIcfRole,
  useAuthStore,
} from "../store/authStore";
import { KPITableView } from "./KPITableView";
import { mapStoredSettingRowsToTrackingItems } from "../pages/employee/KPIPage";

/**
 * Menentukan apakah path saat ini merupakan halaman/submenu modul penilaian tahunan
 * yang memerlukan filter Tahun Penilaian & dukungan tampilan histori siklus selesai,
 * sekaligus menghindari duplikasi dropdown pada halaman yang sudah memiliki filter tahun sendiri.
 */
function classifyAnnualRoute(pathname: string): {
  isAnnualModule: boolean;
  hasBuiltInYearPicker: boolean;
  moduleKind:
    | "kpi-setting"
    | "smart-goals-setting"
    | "kpi-tracking"
    | "smart-goals-tracking"
    | "appraisal-form"
    | "managerial-skill"
    | "project"
    | "inter-dept-feedback"
    | "rca"
    | "monitoring"
    | "summary"
    | "calibration"
    | "other";
  title: string;
} {
  const sub = "/" + pathname.split("/").slice(2).join("/");
  // Halaman yang sudah merender dropdown Tahun sendiri di header utamanya
  const builtInSet = new Set([
    "/profile",
    "/profile/overview",
    "/profile/results",
    "/appraisal",
    "/my-pa",
    "/modules",
    "/cycle-history",
    "/settings/cycle",
    "/cycle",
  ]);
  if (
    builtInSet.has(sub) ||
    sub.startsWith("/appraisal/") ||
    sub.startsWith("/my-pa/") ||
    sub.startsWith("/approvals/setting") ||
    sub.startsWith("/approvals/measurement") ||
    sub.startsWith("/approvals/settings/kpi") ||
    pathname === "/hr" ||
    sub.startsWith("/analytics")
  ) {
    return { isAnnualModule: false, hasBuiltInYearPicker: true, moduleKind: "other", title: "" };
  }

  // Abaikan halaman administrasi master / sistem non-siklus
  if (
    sub.startsWith("/dashboard") ||
    sub.startsWith("/settings/") ||
    sub.startsWith("/kpi/kpi-format") ||
    sub.startsWith("/help-feedback") ||
    sub.startsWith("/documents") ||
    sub.startsWith("/notifications") ||
    sub.startsWith("/approvals/delegation") ||
    sub.startsWith("/open-lock")
  ) {
    return { isAnnualModule: false, hasBuiltInYearPicker: false, moduleKind: "other", title: "" };
  }

  if (sub.startsWith("/setting/kpi")) {
    return { isAnnualModule: true, hasBuiltInYearPicker: false, moduleKind: "kpi-setting", title: "KPI Setting" };
  }
  if (sub.startsWith("/setting/smart-goals")) {
    return { isAnnualModule: true, hasBuiltInYearPicker: false, moduleKind: "smart-goals-setting", title: "SMART Goals — Setting" };
  }
  if (sub.startsWith("/setting")) {
    return { isAnnualModule: true, hasBuiltInYearPicker: false, moduleKind: "kpi-setting", title: "PA Setting" };
  }
  if (sub.startsWith("/measurement/kpi")) {
    return { isAnnualModule: true, hasBuiltInYearPicker: false, moduleKind: "kpi-tracking", title: "KPI Tracking" };
  }
  if (sub.startsWith("/measurement/smart-goals-review")) {
    return { isAnnualModule: true, hasBuiltInYearPicker: false, moduleKind: "other", title: "SMART Goals — Review" };
  }
  if (sub.startsWith("/measurement/smart-goals")) {
    return { isAnnualModule: true, hasBuiltInYearPicker: false, moduleKind: "smart-goals-tracking", title: "SMART Goals — Measurement" };
  }
  if (sub.startsWith("/measurement/appraisal-form")) {
    return { isAnnualModule: true, hasBuiltInYearPicker: false, moduleKind: "appraisal-form", title: "Appraisal Form" };
  }
  if (sub.startsWith("/measurement/managerial-skill")) {
    return { isAnnualModule: true, hasBuiltInYearPicker: false, moduleKind: "managerial-skill", title: "Managerial Skill" };
  }
  if (sub.startsWith("/measurement/project")) {
    return { isAnnualModule: true, hasBuiltInYearPicker: false, moduleKind: "project", title: "Project Outside Job Scope" };
  }
  if (sub.startsWith("/measurement/feedback") || sub.startsWith("/measurement/inter-department-feedback") || sub.startsWith("/approvals/feedback")) {
    return { isAnnualModule: true, hasBuiltInYearPicker: false, moduleKind: "inter-dept-feedback", title: "Inter-Department Feedback" };
  }
  if (sub.startsWith("/measurement/rca")) {
    return { isAnnualModule: true, hasBuiltInYearPicker: false, moduleKind: "rca", title: "Root Cause Analysis (RCA)" };
  }
  if (sub.startsWith("/measurement")) {
    return { isAnnualModule: true, hasBuiltInYearPicker: false, moduleKind: "other", title: "PA Measurement" };
  }
  if (sub.startsWith("/monitoring")) {
    return { isAnnualModule: true, hasBuiltInYearPicker: false, moduleKind: "monitoring", title: "PA Monitoring" };
  }
  if (sub.startsWith("/summary")) {
    return { isAnnualModule: true, hasBuiltInYearPicker: false, moduleKind: "summary", title: "Performance Appraisal Summary" };
  }
  if (sub.startsWith("/calibration") || sub.startsWith("/approvals/calibration") || sub.startsWith("/year-end")) {
    return { isAnnualModule: true, hasBuiltInYearPicker: false, moduleKind: "calibration", title: "Calibration & Year-End" };
  }
  return { isAnnualModule: false, hasBuiltInYearPicker: false, moduleKind: "other", title: "" };
}

function HistoricalModuleArchiveView({
  year,
  moduleKind,
  title,
  onBackToActive,
  activeYear,
}: {
  year: string;
  moduleKind: ReturnType<typeof classifyAnnualRoute>["moduleKind"];
  title: string;
  onBackToActive: () => void;
  activeYear: string;
}) {
  const { activeUser } = useAuthStore();
  const snap = loadCycleArchiveSnapshot(year);
  const ownArchive = loadEmployeeCycleArchive(year, activeUser.employeeId);
  const isMultiEmployeeView = moduleKind === "monitoring" || moduleKind === "summary" || moduleKind === "calibration";

  const scopedEmployees = useMemo<ArchivedEmployeeCycleRecord[]>(() => {
    if (!snap) return [];
    const all = Object.values(snap.employeesByNormId);
    if (isAdminOrHrIcfRole(activeUser.role) || activeUser.role === "BOD") return all;
    return all.filter(
      (rec) =>
        rec.employeeId.toLowerCase() === activeUser.employeeId.toLowerCase() ||
        canUserAccessEmployeeData(activeUser, rec.employeeId),
    );
  }, [snap, activeUser]);

  if (!snap) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-10 text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
          <Archive className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-[#1A284F]">
          Belum Ada Arsip Transaksi untuk Tahun {year}
        </h3>
        <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
          Data histori tahunan untuk modul <strong>{title}</strong> pada periode {year} tidak ditemukan atau siklus belum diarsipkan.
        </p>
        <button
          type="button"
          onClick={onBackToActive}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1A284F] text-white text-xs font-semibold hover:bg-[#243869] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Kembali ke Siklus Aktif ({activeYear})
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-gradient-to-r from-[#1A284F] to-[#263c73] rounded-2xl p-5 text-white flex items-center justify-between gap-4 flex-wrap shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
            <History className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold">
                {title} — Arsip Histori {year}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-400/20 text-emerald-200 border border-emerald-300/30">
                Completed · Read Only
              </span>
            </div>
            <p className="text-xs text-white/75 mt-0.5">
              Periode {snap.periodLabel} · Diarsipkan pada {snap.archivedAt} · Owner: {activeUser.name} ({activeUser.employeeId})
            </p>
          </div>
        </div>
        {ownArchive && !isMultiEmployeeView && (
          <div className="flex items-center gap-3 bg-white/10 border border-white/15 rounded-xl px-4 py-2.5">
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-wider text-white/70">Total Score {year}</p>
              <p className="text-base font-extrabold text-white">
                {ownArchive.totalScore.toFixed(1)}% · Grade {ownArchive.grade}
              </p>
            </div>
          </div>
        )}
      </div>

      {isMultiEmployeeView ? (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#1A284F]">
              Rekap Histori Penilaian Tahun {year} ({scopedEmployees.length} Karyawan dalam Wewenang Anda)
            </h3>
            <span className="text-xs text-gray-500">Rata-rata Perusahaan: <strong>{snap.avgScore}%</strong></span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#1A284F] text-white">
                  <th className="py-2.5 px-3 text-left">ID Karyawan</th>
                  <th className="py-2.5 px-3 text-left">Nama</th>
                  <th className="py-2.5 px-3 text-left">Unit Usaha</th>
                  <th className="py-2.5 px-3 text-left">Divisi / Dept</th>
                  <th className="py-2.5 px-3 text-center">KPI</th>
                  <th className="py-2.5 px-3 text-center">SMART Goals</th>
                  <th className="py-2.5 px-3 text-center">Appraisal Form</th>
                  <th className="py-2.5 px-3 text-center">Total Score</th>
                  <th className="py-2.5 px-3 text-center">Grade</th>
                </tr>
              </thead>
              <tbody>
                {scopedEmployees.map((emp, i) => (
                  <tr key={emp.normEmployeeId} className={i % 2 === 0 ? "bg-white" : "bg-slate-50/60"}>
                    <td className="py-2.5 px-3 border-b border-gray-100 font-mono font-semibold text-[#1A284F]">{emp.employeeId}</td>
                    <td className="py-2.5 px-3 border-b border-gray-100 font-semibold text-gray-800">{emp.name}</td>
                    <td className="py-2.5 px-3 border-b border-gray-100 text-gray-600">{emp.company}</td>
                    <td className="py-2.5 px-3 border-b border-gray-100 text-gray-500">{[emp.division, emp.department].filter(Boolean).join(" · ") || "—"}</td>
                    <td className="py-2.5 px-3 border-b border-gray-100 text-center font-semibold">{emp.kpiScore > 0 ? `${emp.kpiScore.toFixed(1)}%` : "—"}</td>
                    <td className="py-2.5 px-3 border-b border-gray-100 text-center font-semibold">{emp.smartGoalsScore > 0 ? `${emp.smartGoalsScore.toFixed(1)}%` : "—"}</td>
                    <td className="py-2.5 px-3 border-b border-gray-100 text-center font-semibold">{emp.appraisalFormScore > 0 ? `${emp.appraisalFormScore.toFixed(1)}%` : "—"}</td>
                    <td className="py-2.5 px-3 border-b border-gray-100 text-center font-bold text-[#1A284F]">{emp.totalScore > 0 ? `${emp.totalScore.toFixed(1)}%` : "—"}</td>
                    <td className="py-2.5 px-3 border-b border-gray-100 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {emp.grade}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : moduleKind === "kpi-setting" && ownArchive ? (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#1A284F]">
              Daftar KPI Setting Personal Tahun {year} ({ownArchive.kpiSettingItems.length} Indikator)
            </h3>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5" /> Archived
            </span>
          </div>
          {ownArchive.kpiSettingItems.length === 0 ? (
            <div className="p-10 text-center text-xs text-gray-400">Tidak ada item KPI Setting tercatat pada siklus {year}.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-[#1A284F] text-white">
                    <th className="py-2.5 px-3 text-center w-12">No</th>
                    <th className="py-2.5 px-3 text-left">Perspektif</th>
                    <th className="py-2.5 px-3 text-left">KPI</th>
                    <th className="py-2.5 px-3 text-left">Satuan</th>
                    <th className="py-2.5 px-3 text-center">Formula</th>
                    <th className="py-2.5 px-3 text-center">Bobot</th>
                    <th className="py-2.5 px-3 text-center">Baseline</th>
                    <th className="py-2.5 px-3 text-center">Target {year}</th>
                    <th className="py-2.5 px-3 text-center">Polaritas</th>
                  </tr>
                </thead>
                <tbody>
                  {ownArchive.kpiSettingItems.map((it, idx) => (
                    <tr key={String(it.id ?? idx)} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/60"}>
                      <td className="py-2.5 px-3 border-b border-gray-100 text-center font-semibold">{String(it.no ?? idx + 1)}</td>
                      <td className="py-2.5 px-3 border-b border-gray-100 font-semibold text-[#1A284F]">{String(it.perspektif ?? "—")}</td>
                      <td className="py-2.5 px-3 border-b border-gray-100 font-medium text-gray-800">{String(it.kpi ?? "—")}</td>
                      <td className="py-2.5 px-3 border-b border-gray-100 text-gray-600">{String(it.satuan ?? "—")}</td>
                      <td className="py-2.5 px-3 border-b border-gray-100 text-center text-gray-600">{String(it.formula ?? "—")}</td>
                      <td className="py-2.5 px-3 border-b border-gray-100 text-center font-bold text-[#1A284F]">{String(it.bobot ?? "—")}</td>
                      <td className="py-2.5 px-3 border-b border-gray-100 text-center text-gray-600">{String(it.baseline2025 ?? "—")}</td>
                      <td className="py-2.5 px-3 border-b border-gray-100 text-center font-bold text-[#1A284F]">{String(it.target2026 ?? "—")}</td>
                      <td className="py-2.5 px-3 border-b border-gray-100 text-center text-gray-600">{String(it.polaritas ?? "—")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : moduleKind === "kpi-tracking" && ownArchive && ownArchive.kpiSettingItems.length > 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#1A284F]">
              Histori Realisasi KPI Tracking Tahun {year} — Skor Akhir KPI: {ownArchive.kpiScore.toFixed(1)}%
            </h3>
          </div>
          <KPITableView
            kpiItems={mapStoredSettingRowsToTrackingItems(ownArchive.kpiSettingItems)}
            months={ownArchive.kpiTracking.months.map((m) => ({ ...m, cells: m.cells ?? {} }))}
            cells={ownArchive.kpiTracking.cellsMap}
            ownerEmployeeId={ownArchive.employeeId}
            targetYear={year}
          />
        </div>
      ) : ownArchive ? (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 space-y-4">
          <h3 className="text-sm font-bold text-[#1A284F]">
            Ringkasan Histori Modul Penilaian Anda — Tahun {year}
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {ownArchive.moduleBreakdown.map((m) => (
              <div key={m.module} className="rounded-xl border border-gray-200 bg-slate-50/60 p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-gray-800">{m.module}</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">Status: {m.status}</p>
                </div>
                <div className="text-right">
                  <p className="text-base font-extrabold text-[#1A284F]">{m.score > 0 ? `${m.score.toFixed(1)}%` : "—"}</p>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Grade {m.grade}
                  </span>
                </div>
              </div>
            ))}
          </div>
          {ownArchive.smartGoals.length > 0 && (moduleKind === "smart-goals-setting" || moduleKind === "smart-goals-tracking") && (
            <div className="pt-3 border-t border-gray-100 space-y-2">
              <p className="text-xs font-bold text-[#1A284F]">Daftar SMART Goals ({ownArchive.smartGoals.length} Goal):</p>
              {ownArchive.smartGoals.map((g, gi) => (
                <div key={gi} className="rounded-xl border border-gray-200 p-3 text-xs space-y-1">
                  <p className="font-bold text-gray-800">{gi + 1}. {String(g.specific || g.title || "Goal")}</p>
                  {Boolean(g.measurable) && <p className="text-gray-600">Measurable: {String(g.measurable)}</p>}
                </div>
              ))}
            </div>
          )}
          {ownArchive.rcas.length > 0 && moduleKind === "rca" && (
            <div className="pt-3 border-t border-gray-100 space-y-2">
              <p className="text-xs font-bold text-[#1A284F]">Daftar RCA ({ownArchive.rcas.length} Dokumen):</p>
              {ownArchive.rcas.map((r, ri) => (
                <div key={ri} className="rounded-xl border border-gray-200 p-3 text-xs flex items-center justify-between">
                  <div>
                    <p className="font-bold text-gray-800">{String(r.kpiIndicator || "RCA")}</p>
                    <p className="text-gray-500">Periode: {String(r.monthLabel || r.periode || "—")}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                    {String(r.approvalStatus || "Completed")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-xs text-gray-500">
          Tidak ditemukan data penilaian milik akun Anda pada arsip siklus {year}.
        </div>
      )}
    </div>
  );
}

export function AppraisalCycleYearShell({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [, setCycleTick] = useState(0);
  const cycleState = loadCycleManagementState();
  const activeYear = cycleState.activeCycleYear;
  const availableYears = getAvailableAppraisalYears();
  const [selectedYear, setSelectedYear] = useState<string>(activeYear);
  const [isHeaderCollapsed, setIsHeaderCollapsed] = useState<boolean>(false);

  useEffect(() => {
    void refreshCycleArchivesFromBackend();
    const bump = () => setCycleTick((t) => t + 1);
    window.addEventListener(CYCLE_UPDATED_EVENT, bump);
    window.addEventListener("pa-db-hydrated", bump);
    window.addEventListener("appraisal-updated", bump);
    return () => {
      window.removeEventListener(CYCLE_UPDATED_EVENT, bump);
      window.removeEventListener("pa-db-hydrated", bump);
      window.removeEventListener("appraisal-updated", bump);
    };
  }, []);

  // Sinkronkan selectedYear apabila activeCycleYear baru saja diinisialisasi ke tahun baru
  useEffect(() => {
    if (!availableYears.includes(selectedYear)) {
      setSelectedYear(activeYear);
    }
  }, [activeYear, availableYears, selectedYear]);

  const routeMeta = useMemo(() => classifyAnnualRoute(location.pathname), [location.pathname]);
  const isHistoricalYear = selectedYear !== activeYear;
  const supportsHeaderCollapse =
    routeMeta.moduleKind === "kpi-setting" ||
    routeMeta.moduleKind === "kpi-tracking" ||
    routeMeta.moduleKind === "smart-goals-setting" ||
    routeMeta.moduleKind === "smart-goals-tracking" ||
    routeMeta.moduleKind === "rca" ||
    routeMeta.moduleKind === "appraisal-form" ||
    routeMeta.moduleKind === "project" ||
    routeMeta.moduleKind === "managerial-skill" ||
    routeMeta.moduleKind === "inter-dept-feedback";

  useEffect(() => {
    setIsHeaderCollapsed(false);
  }, [location.pathname]);

  const ctxValue = useMemo<AppraisalYearContextValue>(
    () => ({
      selectedYear,
      setSelectedYear,
      activeYear,
      availableYears,
      isHistoricalYear,
      isActiveCycleClosed: cycleState.isCycleClosed,
      isHeaderCollapsed: supportsHeaderCollapse ? isHeaderCollapsed : false,
      setIsHeaderCollapsed,
      toggleHeaderCollapsed: () => setIsHeaderCollapsed((prev) => !prev),
    }),
    [selectedYear, activeYear, availableYears, isHistoricalYear, cycleState.isCycleClosed, supportsHeaderCollapse, isHeaderCollapsed],
  );

  return (
    <AppraisalYearContext.Provider value={ctxValue}>
      {routeMeta.isAnnualModule && !routeMeta.hasBuiltInYearPicker && (
        supportsHeaderCollapse && isHeaderCollapsed ? (
          <div className="mb-2 flex items-center justify-end">
            <button
              type="button"
              onClick={() => setIsHeaderCollapsed(false)}
              title="Tampilkan Tahun Penilaian, Judul Halaman, dan Status Approval"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-semibold text-[#1A284F] shadow-2xs hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <ChevronDown className="w-3.5 h-3.5 text-[#1A284F]" />
              <span>Show Header</span>
            </button>
          </div>
        ) : (
          <div className="mb-4 flex items-center justify-between gap-3 flex-wrap rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 shadow-2xs">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1A284F]">
                <Calendar className="w-3.5 h-3.5 text-[#1A284F]" />
                Tahun Penilaian:
              </span>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="rounded-lg border border-gray-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-[#1A284F] outline-none focus:border-[#1A284F] cursor-pointer"
              >
                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr} {yr === activeYear ? "(Current Cycle)" : "(History / Completed)"}
                  </option>
                ))}
              </select>
              {isHistoricalYear ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                  <History className="w-3 h-3 text-amber-600" />
                  Mode Histori ({selectedYear}) — Read Only
                </span>
              ) : cycleState.isCycleClosed ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  Siklus {activeYear} Ditutup &amp; Diarsipkan
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-800 border border-sky-200">
                  <Clock className="w-3 h-3 text-sky-600" />
                  Siklus Aktif {activeYear}
                </span>
              )}
            </div>
            <div className="ml-auto flex items-center gap-2 flex-wrap">
              {isHistoricalYear && (
                <button
                  type="button"
                  onClick={() => setSelectedYear(activeYear)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#1A284F] text-white text-xs font-semibold hover:bg-[#243869] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Kembali ke Siklus Aktif ({activeYear})
                </button>
              )}
              {supportsHeaderCollapse && (
                <button
                  type="button"
                  onClick={() => setIsHeaderCollapsed(true)}
                  title="Sembunyikan Tahun Penilaian, Judul Halaman, dan Status Approval"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#1A284F] hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <ChevronUp className="w-3.5 h-3.5 text-[#1A284F]" />
                  <span>Collapse</span>
                </button>
              )}
            </div>
          </div>
        )
      )}
      {routeMeta.isAnnualModule && !routeMeta.hasBuiltInYearPicker && isHistoricalYear ? (
        <HistoricalModuleArchiveView
          year={selectedYear}
          moduleKind={routeMeta.moduleKind}
          title={routeMeta.title}
          activeYear={activeYear}
          onBackToActive={() => setSelectedYear(activeYear)}
        />
      ) : (
        children
      )}
    </AppraisalYearContext.Provider>
  );
}
