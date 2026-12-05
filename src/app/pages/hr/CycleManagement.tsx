import React, { useState, useEffect, useMemo } from "react";
import {
  CheckCircle2,
  Clock,
  Users,
  BarChart2,
  TrendingUp,
  RefreshCw,
  Lock,
  Play,
  ArrowRight,
  Archive,
  RotateCcw,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { DatePickerID } from "../../components/DatePickerID";
import {
  CYCLE_UPDATED_EVENT,
  closeCurrentAppraisalCycle,
  computeLiveCycleOverview,
  initializeNextAppraisalCycle,
  loadAllCycleArchives,
  loadCycleManagementState,
  refreshCycleArchivesFromBackend,
  reopenCurrentAppraisalCycle,
  saveCycleManagementState,
  type ArchivedCycleSnapshot,
} from "../../store/cycleStore";

type PhaseStatus = "completed" | "in-progress" | "upcoming";

function PhaseCircle({ status }: { status: PhaseStatus }) {
  if (status === "completed") {
    return (
      <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0 shadow-sm">
        <CheckCircle2 className="w-5 h-5 text-white" />
      </div>
    );
  }
  if (status === "in-progress") {
    return (
      <div className="relative w-10 h-10 flex-shrink-0">
        <div className="w-10 h-10 rounded-full bg-[#1A284F] flex items-center justify-center shadow-sm">
          <Play className="w-4 h-4 text-white fill-white" />
        </div>
        <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-amber-400 border-2 border-white animate-pulse" />
      </div>
    );
  }
  return (
    <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
      <Clock className="w-5 h-5 text-gray-400" />
    </div>
  );
}

export function CycleManagement() {
  const [tick, setTick] = useState(0);
  const initialCycleState = loadCycleManagementState();
  const [isCycleClosed, setIsCycleClosed] = useState(Boolean(initialCycleState.isCycleClosed));
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [cycleStartDate, setCycleStartDate] = useState(initialCycleState.cycleStartDate);
  const [settingEnd, setSettingEnd] = useState(initialCycleState.settingEnd);
  const [measurementEnd, setMeasurementEnd] = useState(initialCycleState.measurementEnd);
  const [evaluationEnd, setEvaluationEnd] = useState(initialCycleState.evaluationEnd);
  const [dialogueEnd, setDialogueEnd] = useState(initialCycleState.dialogueEnd);
  const [selectedUnits, setSelectedUnits] = useState<Record<string, boolean>>(initialCycleState.selectedUnits);
  const [viewingArchive, setViewingArchive] = useState<ArchivedCycleSnapshot | null>(null);

  useEffect(() => {
    void refreshCycleArchivesFromBackend();
    const onHydrated = () => {
      const s = loadCycleManagementState();
      setIsCycleClosed(Boolean(s.isCycleClosed));
      setCycleStartDate(s.cycleStartDate);
      setSettingEnd(s.settingEnd);
      setMeasurementEnd(s.measurementEnd);
      setEvaluationEnd(s.evaluationEnd);
      setDialogueEnd(s.dialogueEnd);
      setSelectedUnits(s.selectedUnits);
      setTick((t) => t + 1);
    };
    const bumpOnly = () => setTick((t) => t + 1);
    window.addEventListener("pa-db-hydrated", onHydrated);
    window.addEventListener(CYCLE_UPDATED_EVENT, onHydrated);
    window.addEventListener("appraisal-updated", bumpOnly);
    window.addEventListener("pa-auth-updated", bumpOnly);
    return () => {
      window.removeEventListener("pa-db-hydrated", onHydrated);
      window.removeEventListener(CYCLE_UPDATED_EVENT, onHydrated);
      window.removeEventListener("appraisal-updated", bumpOnly);
      window.removeEventListener("pa-auth-updated", bumpOnly);
    };
  }, []);

  const liveOverview = useMemo(() => computeLiveCycleOverview(), [tick, isCycleClosed]);
  const archivesMap = useMemo(() => loadAllCycleArchives(), [tick, isCycleClosed]);
  const pastArchives = useMemo(
    () => Object.values(archivesMap).sort((a, b) => Number(b.year) - Number(a.year)),
    [archivesMap],
  );

  const toggleUnit = (key: string) => {
    const next = { ...selectedUnits, [key]: !(selectedUnits[key] ?? true) };
    setSelectedUnits(next);
    saveCycleManagementState({ selectedUnits: next }, "Updated participating units for next PA cycle");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold text-[#1A284F]">PA Cycle Management</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Kelola siklus tahunan Performance Appraisal, progres aktual lintas modul, dan inisialisasi siklus tahun berikutnya
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="rounded-xl bg-white border border-gray-200 px-4 py-2.5 shadow-2xs text-xs">
            <span className="text-gray-500">Karyawan Aktif Dinilai: </span>
            <span className="font-extrabold text-[#1A284F]">{liveOverview.totalEligibleEmployees}</span>
          </div>
          <div className="rounded-xl bg-white border border-gray-200 px-4 py-2.5 shadow-2xs text-xs">
            <span className="text-gray-500">Rata-rata Skor Aktual: </span>
            <span className="font-extrabold text-[#1A284F]">{liveOverview.companyAvgScore}%</span>
          </div>
        </div>
      </div>

      {/* Section 1: Active Cycle */}
      <section className="space-y-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#1A284F]">
                Active Cycle: {liveOverview.activeYear} Performance Appraisal
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                {liveOverview.evaluatedEmployees} dari {liveOverview.totalEligibleEmployees} karyawan telah memiliki skor terevaluasi ({liveOverview.overallCompletionPct}%) · Top Grade: <strong>{liveOverview.topGrade}</strong>
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold border ${
                isCycleClosed
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-blue-50 text-blue-700 border-blue-200"
              }`}
            >
              {isCycleClosed ? "Closed & Archived" : "In Progress"}
            </span>
          </div>

          {/* Timeline */}
          <div className="overflow-x-auto pb-2">
            <div className="flex items-start min-w-max gap-0">
              {liveOverview.phases.map((phase, idx) => (
                <React.Fragment key={phase.label}>
                  <div className="flex flex-col items-center gap-2 w-48">
                    <PhaseCircle status={phase.status} />
                    <div className="text-center">
                      <p className="text-xs font-semibold text-gray-700 leading-tight">{phase.label}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{phase.period}</p>
                      {phase.status === "completed" && (
                        <span className="text-xs text-green-600 font-medium">Completed</span>
                      )}
                      {phase.status === "in-progress" && (
                        <span className="text-xs text-[#1A284F] font-medium">In Progress</span>
                      )}
                      {phase.status === "upcoming" && (
                        <span className="text-xs text-gray-400 font-medium">Upcoming</span>
                      )}
                    </div>
                  </div>
                  {idx < liveOverview.phases.length - 1 && (
                    <div className="flex-1 h-0.5 bg-gray-200 mt-5 mx-2 min-w-8" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Current + Next Phase Cards */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* Current Phase */}
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 space-y-3">
              <div className="flex items-center gap-2">
                <Play className="w-4 h-4 text-[#1A284F]" />
                <h3 className="text-sm font-semibold text-gray-800">Current Phase Details</h3>
              </div>
              <div className="space-y-1 text-sm">
                <p className="text-gray-500">Phase: <span className="text-gray-800 font-medium">{liveOverview.currentPhase.label}</span></p>
                <p className="text-gray-500">Period: <span className="text-gray-800 font-medium">{liveOverview.currentPhase.period}</span></p>
              </div>
              <div className="space-y-2">
                {liveOverview.currentPhase.moduleProgress.map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-500">{item.label}</span>
                      <span className="font-semibold text-gray-700">
                        {item.completed}/{item.eligible} ({item.pct}%)
                      </span>
                    </div>
                    <div className="bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-[#1A284F] rounded-full h-2 transition-all"
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Next Phase */}
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 space-y-3">
              <div className="flex items-center gap-2">
                <ArrowRight className="w-4 h-4 text-gray-400" />
                <h3 className="text-sm font-semibold text-gray-800">Next Phase</h3>
              </div>
              {liveOverview.nextPhase ? (
                <>
                  <div className="space-y-1 text-sm">
                    <p className="text-gray-500">Phase: <span className="text-gray-800 font-medium">{liveOverview.nextPhase.label}</span></p>
                    <p className="text-gray-500">Period: <span className="text-gray-800 font-medium">{liveOverview.nextPhase.period}</span></p>
                  </div>
                  <div className="text-sm space-y-1">
                    <p className="text-gray-500 font-medium text-xs uppercase tracking-wide">Items</p>
                    <ul className="text-gray-700 space-y-1 text-xs">
                      {liveOverview.nextPhase.moduleProgress.map((mp) => (
                        <li key={mp.label} className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-gray-400" />
                            {mp.label}
                          </span>
                          <span className="text-gray-500 font-semibold">{mp.completed}/{mp.eligible} ({mp.pct}%)</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <span className="inline-block rounded-full px-3 py-0.5 text-xs font-semibold border bg-gray-100 text-gray-500 border-gray-200">
                    {liveOverview.nextPhase.status === "completed"
                      ? "Completed"
                      : liveOverview.nextPhase.status === "in-progress"
                      ? "In Progress"
                      : "Upcoming"}
                  </span>
                </>
              ) : (
                <div className="text-xs text-gray-500 leading-relaxed pt-2">
                  Seluruh tahapan pada siklus {liveOverview.activeYear} telah berada pada fase akhir. Setelah penilaian selesai, Anda dapat menutup siklus ini dan menginisialisasi siklus tahun {liveOverview.nextYear}.
                </div>
              )}
            </div>
          </div>

          {/* Close Cycle Button */}
          {!isCycleClosed && (
            <div className="pt-2">
              {!showCloseConfirm ? (
                <button
                  onClick={() => setShowCloseConfirm(true)}
                  className="border border-red-200 text-red-600 hover:bg-red-50 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors"
                >
                  Close Current Cycle
                </button>
              ) : (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-3">
                  <p className="text-sm text-red-700 font-semibold">Confirm Close Cycle</p>
                  <p className="text-sm text-red-600">
                    Tutup dan arsipkan siklus penilaian tahun <strong>{liveOverview.activeYear}</strong>? Seluruh transaksi, skor, dan modul karyawan akan disimpan ke dalam arsip histori tahun {liveOverview.activeYear} dan tetap dapat dilihat kembali oleh masing-masing owner melalui Filter Tahun.
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowCloseConfirm(false)}
                      className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => {
                        closeCurrentAppraisalCycle();
                        setIsCycleClosed(true);
                        setShowCloseConfirm(false);
                        setTick((t) => t + 1);
                        toast.success(`Siklus ${liveOverview.activeYear} berhasil ditutup dan diarsipkan ke Supabase.`);
                      }}
                      className="bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl px-4 py-2.5 text-sm transition-colors"
                    >
                      Confirm Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
          {isCycleClosed && (
            <div className="flex items-center justify-between gap-3 flex-wrap bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-sm text-green-700 font-medium">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                <span>
                  Siklus PA {liveOverview.activeYear} telah ditutup dan diarsipkan. Silakan inisialisasi siklus tahun {liveOverview.nextYear} di bawah ini.
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  reopenCurrentAppraisalCycle();
                  setIsCycleClosed(false);
                  setTick((t) => t + 1);
                  toast.info(`Siklus PA ${liveOverview.activeYear} dibuka kembali.`);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-green-300 bg-white text-xs font-semibold text-green-800 hover:bg-green-100 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reopen {liveOverview.activeYear} Cycle
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Section 2: Initialize Next Cycle */}
      <section>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
          <div className="flex items-center gap-3">
            <RefreshCw className="w-5 h-5 text-[#1A284F]" />
            <h2 className="text-lg font-bold text-[#1A284F]">
              Initialize {liveOverview.nextYear} Performance Appraisal Cycle
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {/* Performance Year */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Performance Year</label>
              <input
                type="text"
                value={liveOverview.nextYear}
                readOnly
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-400 bg-gray-50 cursor-not-allowed"
              />
            </div>

            {/* Cycle Start Date */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Cycle Start Date</label>
              <DatePickerID
                value={cycleStartDate}
                onChange={setCycleStartDate}
                disabled={!isCycleClosed}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Setting Phase End</label>
              <DatePickerID
                value={settingEnd}
                onChange={setSettingEnd}
                disabled={!isCycleClosed}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Measurement Phase End</label>
              <DatePickerID
                value={measurementEnd}
                onChange={setMeasurementEnd}
                disabled={!isCycleClosed}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Evaluation Phase End</label>
              <DatePickerID
                value={evaluationEnd}
                onChange={setEvaluationEnd}
                disabled={!isCycleClosed}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Year-End Dialogue End</label>
              <DatePickerID
                value={dialogueEnd}
                onChange={setDialogueEnd}
                disabled={!isCycleClosed}
              />
            </div>
          </div>

          {/* Company Units */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Company Units</label>
            <div className="flex flex-wrap gap-3">
              {liveOverview.availableUnitNames.map((unitName) => (
                <label
                  key={unitName}
                  className={`flex items-center gap-2 cursor-pointer px-3 py-2 rounded-xl border text-sm transition-colors ${
                    (selectedUnits[unitName] ?? true)
                      ? "bg-[#1A284F]/5 border-[#1A284F]/30 text-[#1A284F] font-medium"
                      : "bg-white border-gray-200 text-gray-500"
                  } ${!isCycleClosed ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  <input
                    type="checkbox"
                    checked={selectedUnits[unitName] ?? true}
                    onChange={() => isCycleClosed && toggleUnit(unitName)}
                    disabled={!isCycleClosed}
                    className="accent-[#1A284F]"
                  />
                  {unitName}
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4 pt-2">
            <button
              disabled={!isCycleClosed}
              onClick={() => {
                const targetYr = liveOverview.nextYear;
                const nextSt = initializeNextAppraisalCycle({
                  cycleStartDate,
                  settingEnd,
                  measurementEnd,
                  evaluationEnd,
                  dialogueEnd,
                  selectedUnits,
                });
                setIsCycleClosed(Boolean(nextSt.isCycleClosed));
                setCycleStartDate(nextSt.cycleStartDate);
                setSettingEnd(nextSt.settingEnd);
                setMeasurementEnd(nextSt.measurementEnd);
                setEvaluationEnd(nextSt.evaluationEnd);
                setDialogueEnd(nextSt.dialogueEnd);
                setTick((t) => t + 1);
                toast.success(`Siklus baru tahun ${targetYr} berhasil diaktifkan! Siklus sebelumnya tersimpan di Past PA Cycles & Filter Tahun.`);
              }}
              className={`bg-[#1A284F] hover:bg-[#243869] text-white font-semibold rounded-xl px-4 py-2.5 text-sm transition-colors flex items-center gap-2 ${!isCycleClosed ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <Play className="w-4 h-4" />
              Initialize &amp; Activate {liveOverview.nextYear} Cycle
            </button>
            {!isCycleClosed && (
              <div className="flex items-center gap-1.5 text-xs text-amber-600">
                <Lock className="w-3.5 h-3.5" />
                New cycle can only be initialized after the current cycle is closed.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 3: Cycle History */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#1A284F]">Past PA Cycles</h2>
        {pastArchives.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center space-y-2">
            <Archive className="w-8 h-8 text-gray-300 mx-auto" />
            <p className="text-sm font-semibold text-gray-600">Belum Ada Siklus yang Ditutup / Diarsipkan</p>
            <p className="text-xs text-gray-400">
              Saat siklus berjalan ({liveOverview.activeYear}) ditutup, seluruh rekapitulasi skor, distribusi grade, dan histori transaksi per karyawan akan muncul otomatis di bagian ini.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-4">
            {pastArchives.map((cycle) => (
            <div key={cycle.year} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-[#1A284F]">{cycle.year}</span>
                <span className="rounded-full px-3 py-0.5 text-xs font-semibold border bg-green-50 text-green-700 border-green-200">
                  Completed
                </span>
              </div>
              <p className="text-xs text-gray-400">{cycle.periodLabel} · Diarsipkan {cycle.archivedAt}</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Users className="w-4 h-4 text-gray-400" />
                  <span><span className="font-semibold text-gray-800">{cycle.evaluatedEmployees}/{cycle.totalEmployees}</span> employees evaluated</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <BarChart2 className="w-4 h-4 text-gray-400" />
                  <span>Avg Score: <span className="font-semibold text-gray-800">{cycle.avgScore}%</span></span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <TrendingUp className="w-4 h-4 text-gray-400" />
                  <span>Top Grade: <span className="font-semibold text-[#1A284F]">{cycle.topGrade}</span></span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingArchive(cycle)}
                className="flex items-center gap-1 text-sm text-[#1A284F] font-semibold hover:underline cursor-pointer"
              >
                View Archive
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            ))}
          </div>
        )}
      </section>

      {viewingArchive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setViewingArchive(null)}>
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#1A284F] text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Arsip Siklus Penilaian Tahun {viewingArchive.year}</h3>
                <p className="text-xs text-white/75">
                  Periode {viewingArchive.periodLabel} · Diarsipkan pada {viewingArchive.archivedAt} oleh {viewingArchive.archivedBy}
                </p>
              </div>
              <button type="button" onClick={() => setViewingArchive(null)} className="p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-5">
              <div className="grid sm:grid-cols-4 gap-3 text-xs">
                <div className="rounded-xl border border-gray-200 p-3.5 bg-slate-50/70">
                  <p className="text-gray-500">Karyawan Terevaluasi</p>
                  <p className="text-lg font-extrabold text-[#1A284F] mt-0.5">{viewingArchive.evaluatedEmployees}/{viewingArchive.totalEmployees}</p>
                </div>
                <div className="rounded-xl border border-gray-200 p-3.5 bg-slate-50/70">
                  <p className="text-gray-500">Completion Rate</p>
                  <p className="text-lg font-extrabold text-emerald-700 mt-0.5">{viewingArchive.completionRate}%</p>
                </div>
                <div className="rounded-xl border border-gray-200 p-3.5 bg-slate-50/70">
                  <p className="text-gray-500">Rata-rata Skor</p>
                  <p className="text-lg font-extrabold text-[#1A284F] mt-0.5">{viewingArchive.avgScore}%</p>
                </div>
                <div className="rounded-xl border border-gray-200 p-3.5 bg-slate-50/70">
                  <p className="text-gray-500">Top Grade</p>
                  <p className="text-lg font-extrabold text-[#1A284F] mt-0.5">{viewingArchive.topGrade}</p>
                </div>
              </div>
              <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#1A284F] text-white">
                      <th className="py-2.5 px-3 text-left">ID Karyawan</th>
                      <th className="py-2.5 px-3 text-left">Nama</th>
                      <th className="py-2.5 px-3 text-left">Unit Usaha</th>
                      <th className="py-2.5 px-3 text-left">Divisi</th>
                      <th className="py-2.5 px-3 text-center">KPI</th>
                      <th className="py-2.5 px-3 text-center">SMART Goals</th>
                      <th className="py-2.5 px-3 text-center">Total Score</th>
                      <th className="py-2.5 px-3 text-center">Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.values(viewingArchive.employeesByNormId).map((emp, idx) => (
                      <tr key={emp.normEmployeeId} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/60"}>
                        <td className="py-2 px-3 border-b border-gray-100 font-mono font-semibold text-[#1A284F]">{emp.employeeId}</td>
                        <td className="py-2 px-3 border-b border-gray-100 font-semibold text-gray-800">{emp.name}</td>
                        <td className="py-2 px-3 border-b border-gray-100 text-gray-600">{emp.company}</td>
                        <td className="py-2 px-3 border-b border-gray-100 text-gray-500">{emp.division || "—"}</td>
                        <td className="py-2 px-3 border-b border-gray-100 text-center">{emp.kpiScore > 0 ? `${emp.kpiScore.toFixed(1)}%` : "—"}</td>
                        <td className="py-2 px-3 border-b border-gray-100 text-center">{emp.smartGoalsScore > 0 ? `${emp.smartGoalsScore.toFixed(1)}%` : "—"}</td>
                        <td className="py-2 px-3 border-b border-gray-100 text-center font-bold text-[#1A284F]">{emp.totalScore > 0 ? `${emp.totalScore.toFixed(1)}%` : "—"}</td>
                        <td className="py-2 px-3 border-b border-gray-100 text-center font-bold text-emerald-700">{emp.grade}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
