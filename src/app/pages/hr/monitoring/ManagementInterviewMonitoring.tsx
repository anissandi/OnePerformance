import { useState, useEffect, useMemo } from "react";
import { Search, MessageSquare, CheckCircle2, AlertCircle, Filter, Calendar, Users, XCircle } from "lucide-react";
import { AnalyticsStatCard, type AnalyticsCardTone } from "../../../components/AnalyticsStatCard";
import { TablePaginationBar } from "../../../components/TablePaginationBar";
import { EMPLOYEES, COMPANY_UNITS, filterMonitoringByModuleAccess } from "./monitoringData";
import { getPenilai1Score, subscribeScores } from "../../supervisor/managementInterviewScoreStore";
import { getEntries, subscribe as subscribeSchedules } from "../../supervisor/interviewScheduleStore";
import { getModuleWeightFraction } from "../../shared/scoringWeightStore";
import { loadManagedUsers, resolveEffectiveUserGrouping } from "../../../store/authStore";

// ─── Types ────────────────────────────────────────────────────────────────────

interface MIRecord {
  employeeId:    string;
  scheduledDate: string | null;
  interviewers:  [string, string, string, string];
  status:        "Selesai" | "Dijadwalkan" | "Cancel" | "Belum Dijadwalkan";
  penilaiScores: [number | null, number | null, number | null, number | null];
  notes:         string;
}

// 4 shared interviewers for PT RSUP (Industry) sessions
const INTERVIEWERS: [string, string, string, string] = [
  "Direktur Operasional",
  "Direktur Keuangan",
  "Direktur Produksi",
  "Direktur Pemasaran",
];

// ─── Mock data ────────────────────────────────────────────────────────────────
// PT RSUP (Industry): E002, E011, E013, E014 → Dijadwalkan
// All others → Belum Dijadwalkan

const MI_DATA: MIRecord[] = [];
const _UNUSED_MI_DATA: MIRecord[] = [
  // ── PT RSUP (Industry) — Scheduled ───────────────────────────────────────
  {
    employeeId: "E002", scheduledDate: "2026-07-15",
    interviewers: INTERVIEWERS, status: "Dijadwalkan",
    penilaiScores: [null, null, null, null], notes: "",
  },
  {
    employeeId: "E011", scheduledDate: "2026-07-15",
    interviewers: INTERVIEWERS, status: "Dijadwalkan",
    penilaiScores: [null, null, null, null], notes: "",
  },
  {
    employeeId: "E013", scheduledDate: "2026-07-15",
    interviewers: INTERVIEWERS, status: "Dijadwalkan",
    penilaiScores: [null, null, null, null], notes: "",
  },
  {
    employeeId: "E014", scheduledDate: "2026-07-15",
    interviewers: INTERVIEWERS, status: "Dijadwalkan",
    penilaiScores: [null, null, null, null], notes: "",
  },
  // ── All other employees — Unscheduled ─────────────────────────────────────
  { employeeId: "E001", scheduledDate: null, interviewers: INTERVIEWERS, status: "Belum Dijadwalkan", penilaiScores: [null, null, null, null], notes: "" },
  { employeeId: "E003", scheduledDate: null, interviewers: INTERVIEWERS, status: "Belum Dijadwalkan", penilaiScores: [null, null, null, null], notes: "" },
  { employeeId: "E004", scheduledDate: null, interviewers: INTERVIEWERS, status: "Belum Dijadwalkan", penilaiScores: [null, null, null, null], notes: "" },
  { employeeId: "E005", scheduledDate: null, interviewers: INTERVIEWERS, status: "Belum Dijadwalkan", penilaiScores: [null, null, null, null], notes: "" },
  { employeeId: "E006", scheduledDate: null, interviewers: INTERVIEWERS, status: "Belum Dijadwalkan", penilaiScores: [null, null, null, null], notes: "" },
  { employeeId: "E007", scheduledDate: null, interviewers: INTERVIEWERS, status: "Belum Dijadwalkan", penilaiScores: [null, null, null, null], notes: "" },
  { employeeId: "E008", scheduledDate: null, interviewers: INTERVIEWERS, status: "Belum Dijadwalkan", penilaiScores: [null, null, null, null], notes: "" },
  { employeeId: "E009", scheduledDate: null, interviewers: INTERVIEWERS, status: "Belum Dijadwalkan", penilaiScores: [null, null, null, null], notes: "" },
  { employeeId: "E010", scheduledDate: null, interviewers: INTERVIEWERS, status: "Belum Dijadwalkan", penilaiScores: [null, null, null, null], notes: "" },
  { employeeId: "E012", scheduledDate: null, interviewers: INTERVIEWERS, status: "Belum Dijadwalkan", penilaiScores: [null, null, null, null], notes: "" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const STATUS_STYLE = {
  Selesai:             { bg: "bg-green-100 text-green-700", icon: CheckCircle2 },
  Dijadwalkan:         { bg: "bg-blue-100 text-blue-700",   icon: Calendar     },
  Cancel:              { bg: "bg-red-100 text-red-700",     icon: XCircle      },
  "Belum Dijadwalkan": { bg: "bg-gray-100 text-gray-500",   icon: AlertCircle  },
};

// score (1–5) → percentage (0–100)
function toPercent(score: number): number {
  return Math.round((score / 5) * 100 * 100) / 100;
}

// average of non-null 1–5 scores → percentage
function computeFinalScore(scores: (number | null)[]): number | null {
  const valid = scores.filter((s): s is number => s !== null);
  if (valid.length === 0) return null;
  const avg = valid.reduce((a, b) => a + b, 0) / valid.length;
  return toPercent(avg);
}

function ScoreBadge({ score }: { score: number | null }) {
  if (score === null) return <span className="text-gray-300 text-xs">—</span>;
  const pct = toPercent(score);
  const c = pct >= 90 ? "text-green-700 bg-green-100"
    : pct >= 70 ? "text-blue-700 bg-blue-100"
    : pct >= 50 ? "text-amber-700 bg-amber-100"
    : "text-rose-700 bg-rose-100";
  return <span className={`px-2 py-0.5 rounded text-xs font-bold ${c}`}>{pct.toFixed(2)}%</span>;
}

function FinalScoreBadge({ score }: { score: number | null }) {
  if (score === null) return <span className="text-gray-300 text-xs">—</span>;
  const c = score >= 90 ? "text-green-700 bg-green-100 border-green-200"
    : score >= 70 ? "text-blue-700 bg-blue-100 border-blue-200"
    : score >= 50 ? "text-amber-700 bg-amber-100 border-amber-200"
    : "text-rose-700 bg-rose-100 border-rose-200";
  return <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${c}`}>{score.toFixed(2)}%</span>;
}

// ─── Main component ───────────────────────────────────────────────────────────

export function HRMonitoringManagementInterview({ lockedUnits }: { lockedUnits?: string[] } = {}) {
  const [search, setSearch]           = useState("");
  const [unitFilter, setUnitFilter]   = useState("Semua Unit");
  const [divisiFilter, setDivisiFilter] = useState("Semua Divisi");
  const [deptFilter, setDeptFilter]     = useState("Semua Departemen");
  const [bagianFilter, setBagianFilter] = useState("Semua Bagian");
  const [statusFilter, setStatusFilter] = useState("Semua Status");
  const [, forceUpdate] = useState(0);

  useEffect(() => subscribeScores(() => forceUpdate(n => n + 1)), []);
  useEffect(() => {
    const bump = () => forceUpdate((n) => n + 1);
    const unsub = subscribeSchedules(bump);
    window.addEventListener("pa-db-hydrated", bump);
    window.addEventListener("appraisal-updated", bump);
    return () => {
      unsub();
      window.removeEventListener("pa-db-hydrated", bump);
      window.removeEventListener("appraisal-updated", bump);
    };
  }, []);

  const liveSchedules = getEntries();
  const managedUsers = loadManagedUsers();

  const filteredEmployees = filterMonitoringByModuleAccess(
    lockedUnits ? EMPLOYEES.filter(e => lockedUnits.includes(e.unit)) : EMPLOYEES,
    "Management Interview",
  );

  // Merge static MI_DATA with live Score Penilai 1 from BOD assessment
  const mergedMI = MI_DATA.map(rec => {
    const live = getPenilai1Score(rec.employeeId);
    const penilaiScores: [number | null, number | null, number | null, number | null] =
      live !== null
        ? [live, rec.penilaiScores[1], rec.penilaiScores[2], rec.penilaiScores[3]]
        : rec.penilaiScores;
    return { ...rec, penilaiScores };
  });

  const allRows = filteredEmployees.map((emp) => {
    const live = getPenilai1Score(emp.id, emp.name);
    const found = mergedMI.find((k) => k.employeeId === emp.id);
    const schedForEmp = liveSchedules.find(
      (s) =>
        s.status !== "Cancelled" &&
        ((s.addedUserIds ?? []).some((id) => id.trim().toLowerCase() === emp.id.trim().toLowerCase()) ||
          s.addedUsers.some((nm) => nm.trim().toLowerCase() === emp.name.trim().toLowerCase())),
    );
    const cancelledForEmp = !schedForEmp
      ? liveSchedules.find(
          (s) =>
            s.status === "Cancelled" &&
            ((s.addedUserIds ?? []).some((id) => id.trim().toLowerCase() === emp.id.trim().toLowerCase()) ||
              s.addedUsers.some((nm) => nm.trim().toLowerCase() === emp.name.trim().toLowerCase())),
        )
      : undefined;
    const refSched = schedForEmp ?? cancelledForEmp;
    const schedIntvs = refSched?.interviewers ?? [];
    const tupleIntvs: [string, string, string, string] = [
      schedIntvs[0] || INTERVIEWERS[0],
      schedIntvs[1] || "",
      schedIntvs[2] || "",
      schedIntvs[3] || "",
    ];
    const mi: MIRecord = found ?? {
      employeeId: emp.id,
      scheduledDate: refSched?.scheduledDate ?? null,
      interviewers: refSched ? tupleIntvs : INTERVIEWERS,
      status: live !== null ? "Selesai" : schedForEmp ? "Dijadwalkan" : cancelledForEmp ? "Cancel" : "Belum Dijadwalkan",
      penilaiScores: [live, null, null, null],
      notes: "",
    };
    return { emp, mi };
  });
  const divisiOptions = Array.from(
    new Set(
      filteredEmployees
        .filter((e) => unitFilter === "Semua Unit" || e.unit === unitFilter)
        .map((e) => (e.division || "").trim())
        .filter(Boolean),
    ),
  ).sort();
  const deptOptions = Array.from(
    new Set(
      filteredEmployees
        .filter((e) => unitFilter === "Semua Unit" || e.unit === unitFilter)
        .filter((e) => divisiFilter === "Semua Divisi" || (e.division || "").trim() === divisiFilter)
        .map((e) => (e.department || "").trim())
        .filter(Boolean),
    ),
  ).sort();
  const bagianOptions = Array.from(
    new Set(
      filteredEmployees
        .filter((e) => unitFilter === "Semua Unit" || e.unit === unitFilter)
        .filter((e) => divisiFilter === "Semua Divisi" || (e.division || "").trim() === divisiFilter)
        .filter((e) => deptFilter === "Semua Departemen" || (e.department || "").trim() === deptFilter)
        .map((e) => (e.bagian || "").trim())
        .filter((v) => Boolean(v && v !== "-" && v !== "—")),
    ),
  ).sort();

  const baseRows = allRows.filter(({ emp, mi }) => {
    if (!mi) return false;
    const q = search.toLowerCase();
    const matchSearch = !q
      || emp.name.toLowerCase().includes(q)
      || emp.id.toLowerCase().includes(q)
      || emp.unit.toLowerCase().includes(q)
      || emp.division.toLowerCase().includes(q)
      || (emp.department ?? "").toLowerCase().includes(q)
      || (emp.bagian ?? "").toLowerCase().includes(q)
      || emp.position.toLowerCase().includes(q);
    const matchUnit   = unitFilter   === "Semua Unit"   || emp.unit   === unitFilter;
    const matchDiv    = divisiFilter === "Semua Divisi" || (emp.division || "").trim() === divisiFilter;
    const matchDept   = deptFilter   === "Semua Departemen" || (emp.department || "").trim() === deptFilter;
    const matchBagian = bagianFilter === "Semua Bagian" || (emp.bagian || "").trim() === bagianFilter;
    const matchStatus = statusFilter === "Semua Status" || mi.status  === statusFilter;
    return matchSearch && matchUnit && matchDiv && matchDept && matchBagian && matchStatus;
  });

  // Sort: rows with a live Score Penilai 1 (most recently updated) first
  baseRows.sort((a, b) => {
    if (a.emp.isSelf !== b.emp.isSelf) return a.emp.isSelf ? -1 : 1;
    const aHasScore = getPenilai1Score(a.emp.id) !== null ? 0 : 1;
    const bHasScore = getPenilai1Score(b.emp.id) !== null ? 0 : 1;
    if (aHasScore !== bHasScore) return aHasScore - bHasScore;
    // Secondary: PT RSUP (Industry) first among equal groups
    const aIsRSUP = a.emp.unit === "PT RSUP (Industry)" ? 0 : 1;
    const bIsRSUP = b.emp.unit === "PT RSUP (Industry)" ? 0 : 1;
    return aIsRSUP - bIsRSUP;
  });

  // Numbered rows after filtering
  const rows = baseRows.map((r, idx) => ({ ...r, no: idx + 1 }));
  const filteredMI = rows.map((r) => r.mi);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  useEffect(() => {
    setCurrentPage(1);
  }, [search, unitFilter, divisiFilter, deptFilter, bagianFilter, statusFilter]);
  const safePage = Math.min(currentPage, Math.max(1, Math.ceil(rows.length / pageSize)));
  const pagedRows = useMemo(
    () => rows.slice((safePage - 1) * pageSize, safePage * pageSize),
    [rows, safePage, pageSize],
  );
  const managedUsersByLower = useMemo(
    () => new Map(managedUsers.map((u) => [u.employeeId.toLowerCase(), u])),
    [managedUsers],
  );

  const hasActiveFilters = unitFilter !== "Semua Unit" || divisiFilter !== "Semua Divisi" || deptFilter !== "Semua Departemen" || bagianFilter !== "Semua Bagian" || statusFilter !== "Semua Status";

  const done         = filteredMI.filter(k => k.status === "Selesai").length;
  const scheduled    = filteredMI.filter(k => k.status === "Dijadwalkan").length;
  const notScheduled = filteredMI.filter(k => k.status === "Belum Dijadwalkan").length;
  const validFinals  = filteredMI.map(k => computeFinalScore(k.penilaiScores)).filter((s): s is number => s !== null);
  const avgScore     = validFinals.length
    ? (validFinals.reduce((a, b) => a + b, 0) / validFinals.length).toFixed(2)
    : "—";

  return (
    <div className="w-full flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <MessageSquare className="w-5 h-5 text-indigo-600" />
            <h1 className="text-[26px] font-bold text-[#1A284F]">Management Interview Monitoring</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-[#1A284F] text-white text-xs font-bold">2026</span>
          </div>
          <p className="text-gray-500 text-sm">Monitor management interview status and results for all employees</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {([
          { label: "Total Employees",   value: rows.length,              sub: "in Mgmt Interview scope", tone: "navy" as AnalyticsCardTone,       icon: <Users className="w-5 h-5" /> },
          { label: "Interview Done",    value: done,                     sub: "completed",              tone: "emerald" as AnalyticsCardTone,    icon: <CheckCircle2 className="w-5 h-5" /> },
          { label: "Scheduled",         value: scheduled,                sub: "awaiting execution",     tone: "teal" as AnalyticsCardTone,       icon: <Calendar className="w-5 h-5" /> },
          { label: "Not Yet Scheduled", value: notScheduled,             sub: `Avg score: ${avgScore}`, tone: "terracotta" as AnalyticsCardTone, icon: <MessageSquare className="w-5 h-5" /> },
        ]).map((s, idx) => (
          <AnalyticsStatCard key={s.label} title={s.label} value={s.value} subtitle={s.sub} icon={s.icon} tone={s.tone} index={idx} />
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center bg-white border border-gray-200 rounded-2xl px-4 py-3 shadow-sm">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-gray-400 shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, ID, division, unit..."
            className="text-sm outline-none bg-transparent flex-1 text-gray-700 placeholder-gray-400"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-gray-400" />
          <select value={unitFilter} onChange={(e) => { setUnitFilter(e.target.value); setDivisiFilter("Semua Divisi"); setDeptFilter("Semua Departemen"); setBagianFilter("Semua Bagian"); }} className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-600 cursor-pointer">
            <option value="Semua Unit">Semua Unit</option>
            {(lockedUnits ?? COMPANY_UNITS).map((u) => <option key={u}>{u}</option>)}
          </select>
        </div>
        <select value={divisiFilter} onChange={(e) => { setDivisiFilter(e.target.value); setDeptFilter("Semua Departemen"); setBagianFilter("Semua Bagian"); }} className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-600 cursor-pointer">
          <option value="Semua Divisi">Semua Divisi</option>
          {divisiOptions.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); setBagianFilter("Semua Bagian"); }} className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-600 cursor-pointer">
          <option value="Semua Departemen">Semua Departemen</option>
          {deptOptions.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={bagianFilter} onChange={(e) => setBagianFilter(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-600 cursor-pointer">
          <option value="Semua Bagian">Semua Bagian</option>
          {bagianOptions.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
        <div className="flex items-center gap-2">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-600 cursor-pointer">
            {["Semua Status", "Selesai", "Dijadwalkan", "Cancel", "Belum Dijadwalkan"].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        {hasActiveFilters && (
          <button onClick={() => { setUnitFilter("Semua Unit"); setDivisiFilter("Semua Divisi"); setDeptFilter("Semua Departemen"); setBagianFilter("Semua Bagian"); setStatusFilter("Semua Status"); }} className="text-xs text-red-500 hover:text-red-700 underline">Reset filters</button>
        )}
        <span className="ml-auto text-xs text-gray-400">{rows.length} employees shown</span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="text-left border-collapse" style={{ minWidth: "1800px" }}>
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-semibold text-gray-500 uppercase tracking-wide">
                <th className="py-3 px-3 text-center">No.</th>
                <th className="py-3 px-3">Emp. ID</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Company Unit</th>
                <th className="py-3 px-4">Division</th>
                <th className="py-3 px-4">Position</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-center">Interview Date</th>
                <th className="py-3 px-4">Interviewer</th>
                <th className="py-3 px-3 text-center">Score Penilai 1</th>
                <th className="py-3 px-3 text-center">Score Penilai 2</th>
                <th className="py-3 px-3 text-center">Score Penilai 3</th>
                <th className="py-3 px-3 text-center">Score Penilai 4</th>
                <th className="py-3 px-4 text-center">Score (%)</th>
                <th className="py-3 px-4 text-center">Bobot MI</th>
                <th className="py-3 px-4 text-center">Nilai Akhir (× Bobot)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {pagedRows.map(({ no, emp, mi }) => {
                const st          = STATUS_STYLE[mi.status];
                const Icon        = st.icon;
                const finalScore  = computeFinalScore(mi.penilaiScores);
                const matchedManaged = managedUsersByLower.get(emp.id.toLowerCase());
                const effGrouping = matchedManaged ? resolveEffectiveUserGrouping(matchedManaged) : "Ka./Wa.Ka.Div ke atas";
                const wFrac = getModuleWeightFraction(emp.unit, effGrouping, "Management Interview", 0.1) || 0.1;
                const weightedScore = finalScore !== null ? parseFloat((finalScore * wFrac).toFixed(2)) : null;
                return (
                  <tr key={emp.id} className={emp.isSelf ? "bg-indigo-50/70 hover:bg-indigo-100/60 transition-colors" : "hover:bg-gray-50/60 transition-colors"}>
                    <td className="py-3 px-3 text-center text-xs font-semibold text-gray-400">{no}</td>
                    <td className="py-3 px-3">
                      <span className="text-[11px] font-mono font-semibold text-[#1A284F] bg-[#1A284F]/8 px-1.5 py-0.5 rounded">{emp.id}</span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-gray-800 whitespace-nowrap">{emp.name}</p>
                        {emp.isSelf && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                            Data Saya
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-xs text-gray-600 leading-snug">{emp.unit}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-xs text-gray-600 leading-snug">{emp.division}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-xs text-gray-600 leading-snug">{emp.position}</p>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${st.bg}`}>
                        <Icon className="w-3 h-3" />{mi.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {mi.scheduledDate
                        ? <span className="text-xs text-gray-700 whitespace-nowrap">{mi.scheduledDate}</span>
                        : <span className="text-gray-300 text-xs">—</span>}
                    </td>
                    <td className="py-3 px-4">
                      {mi.status !== "Belum Dijadwalkan" ? (
                        <span className="text-[10px] font-medium text-indigo-700">
                          {mi.interviewers.filter(Boolean).join(", ")}
                        </span>
                      ) : (
                        <span className="text-gray-300 text-xs">—</span>
                      )}
                    </td>
                    {mi.penilaiScores.map((score, i) => (
                      <td key={i} className="py-3 px-3 text-center">
                        <ScoreBadge score={score} />
                      </td>
                    ))}
                    <td className="py-3 px-4 text-center">
                      <FinalScoreBadge score={finalScore} />
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-xs font-semibold text-gray-600">{Math.round(wFrac * 100)}%</span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {weightedScore !== null ? (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#1A284F] text-white">
                          {weightedScore.toFixed(2)}
                        </span>
                      ) : (
                        <span className="text-gray-300 text-xs">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && (
          <div className="py-16 text-center text-gray-400 text-sm">No data matches the selected filter.</div>
        )}
        <TablePaginationBar
          totalItems={rows.length}
          currentPage={safePage}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
          itemLabel="karyawan"
        />
        <div className="px-5 py-2 bg-gray-50 border-t border-gray-100 text-xs text-gray-400 flex items-center gap-4">
          <span>{rows.length} of {filteredEmployees.length} employees shown</span>
          <span className="text-gray-300">·</span>
          <span>Final Score = average of Score Penilai 1–4 (from assessment modal)</span>
        </div>
      </div>
    </div>
  );
}
