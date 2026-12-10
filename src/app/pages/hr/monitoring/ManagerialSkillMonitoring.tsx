import { loadMSSelfRatings, loadAllMSApprovers } from "../../shared/msStore";
import { useAppraisalRevision } from "../../shared/useAppraisalRevision";
import { useEffect, useMemo, useState } from "react";
import { Search, Briefcase, CheckCircle2, AlertCircle, Clock, Filter, TrendingUp, Users } from "lucide-react";
import { AnalyticsStatCard, type AnalyticsCardTone } from "../../../components/AnalyticsStatCard";
import { TablePaginationBar } from "../../../components/TablePaginationBar";
import { EMPLOYEES, COMPANY_UNITS, filterMonitoringByModuleAccess } from "./monitoringData";

// ─── Data ─────────────────────────────────────────────────────────────────────

interface MSRecord {
  employeeId: string;
  selfStatus: "Selesai" | "Dalam Proses" | "Belum Mulai";
  supervisorStatus: "Selesai" | "Dalam Proses" | "Belum Mulai";
  items: { no: number; selfScore: number; supScore: number }[];
  lastUpdated: string;
}

const MS_DATA: MSRecord[] = [];
const _UNUSED_MS_DATA: MSRecord[] = [
  {
    employeeId: "E001", selfStatus: "Selesai", supervisorStatus: "Selesai", lastUpdated: "2026-05-30",
    items: [
      { no: 1, selfScore: 4, supScore: 4 },
      { no: 2, selfScore: 4, supScore: 4 },
      { no: 3, selfScore: 4, supScore: 4 },
      { no: 4, selfScore: 4, supScore: 4 },
      { no: 5, selfScore: 4, supScore: 4 },
    ],
  },
  {
    employeeId: "E003", selfStatus: "Selesai", supervisorStatus: "Selesai", lastUpdated: "2026-05-31",
    items: [
      { no: 1, selfScore: 5, supScore: 4 },
      { no: 2, selfScore: 5, supScore: 4 },
      { no: 3, selfScore: 4, supScore: 4 },
      { no: 4, selfScore: 5, supScore: 5 },
      { no: 5, selfScore: 4, supScore: 4 },
    ],
  },
  {
    employeeId: "E005", selfStatus: "Selesai", supervisorStatus: "Dalam Proses", lastUpdated: "2026-05-29",
    items: [
      { no: 1, selfScore: 4, supScore: 0 },
      { no: 2, selfScore: 4, supScore: 0 },
      { no: 3, selfScore: 4, supScore: 0 },
      { no: 4, selfScore: 4, supScore: 0 },
      { no: 5, selfScore: 4, supScore: 0 },
    ],
  },
  {
    employeeId: "E006", selfStatus: "Selesai", supervisorStatus: "Selesai", lastUpdated: "2026-06-01",
    items: [
      { no: 1, selfScore: 4, supScore: 4 },
      { no: 2, selfScore: 4, supScore: 3 },
      { no: 3, selfScore: 3, supScore: 3 },
      { no: 4, selfScore: 4, supScore: 4 },
      { no: 5, selfScore: 4, supScore: 4 },
    ],
  },
  {
    employeeId: "E008", selfStatus: "Selesai", supervisorStatus: "Selesai", lastUpdated: "2026-06-02",
    items: [
      { no: 1, selfScore: 5, supScore: 5 },
      { no: 2, selfScore: 5, supScore: 5 },
      { no: 3, selfScore: 5, supScore: 5 },
      { no: 4, selfScore: 5, supScore: 5 },
      { no: 5, selfScore: 5, supScore: 4 },
    ],
  },
  {
    employeeId: "E010", selfStatus: "Dalam Proses", supervisorStatus: "Belum Mulai", lastUpdated: "2026-05-20",
    items: [],
  },
  {
    employeeId: "E012", selfStatus: "Selesai", supervisorStatus: "Selesai", lastUpdated: "2026-05-31",
    items: [
      { no: 1, selfScore: 4, supScore: 4 },
      { no: 2, selfScore: 4, supScore: 4 },
      { no: 3, selfScore: 4, supScore: 4 },
      { no: 4, selfScore: 4, supScore: 4 },
      { no: 5, selfScore: 4, supScore: 4 },
    ],
  },
  {
    employeeId: "E013", selfStatus: "Selesai", supervisorStatus: "Selesai", lastUpdated: "2026-06-01",
    items: [
      { no: 1, selfScore: 4, supScore: 4 },
      { no: 2, selfScore: 3, supScore: 4 },
      { no: 3, selfScore: 4, supScore: 3 },
      { no: 4, selfScore: 4, supScore: 4 },
      { no: 5, selfScore: 3, supScore: 3 },
    ],
  },
  {
    employeeId: "E014", selfStatus: "Dalam Proses", supervisorStatus: "Belum Mulai", lastUpdated: "2026-05-22",
    items: [],
  },
];

const MS_ITEM_LABELS = [
  "Kepemimpinan",
  "Keselarasan Organisasi",
  "Perencanaan Penerus",
  "Resolusi Konflik Internal",
  "Resolusi Konflik Eksternal",
];

const STATUS_STYLE = {
  Selesai:        { bg: "bg-green-100 text-green-700", icon: CheckCircle2 },
  "Dalam Proses": { bg: "bg-amber-100 text-amber-700", icon: Clock },
  "Belum Mulai":  { bg: "bg-gray-100 text-gray-500",  icon: AlertCircle },
};

function avg(items: { selfScore: number; supScore: number }[], key: "selfScore" | "supScore") {
  const vals = items.map((i) => i[key]).filter((v) => v > 0);
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
}

function ScorePill({ score, label, asPercent = false }: { score: number; label: string; asPercent?: boolean }) {
  if (score === 0) return <span className="text-gray-300 text-sm">—</span>;
  const pct = Math.round(score * 20);
  const color = pct >= 90 ? "text-green-700 bg-green-100" : pct >= 70 ? "text-blue-700 bg-blue-100" : pct >= 50 ? "text-amber-700 bg-amber-100" : "text-rose-700 bg-rose-100";
  return (
    <span className={`inline-flex flex-col items-center px-2.5 py-1 rounded-lg text-xs font-bold ${color}`}>
      <span>{asPercent ? `${pct}%` : score.toFixed(1)}</span>
      <span className="text-[9px] font-normal opacity-70">{label}</span>
    </span>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function HRMonitoringManagerialSkill({ lockedUnits }: { lockedUnits?: string[] } = {}) {
  useAppraisalRevision();
  const [search, setSearch]       = useState("");
  const [unitFilter, setUnitFilter] = useState("Semua Unit");
  const [divisiFilter, setDivisiFilter] = useState("Semua Divisi");
  const [deptFilter, setDeptFilter] = useState("Semua Departemen");
  const [bagianFilter, setBagianFilter] = useState("Semua Bagian");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const supervisors = filterMonitoringByModuleAccess(
    lockedUnits ? EMPLOYEES.filter(e => lockedUnits.includes(e.unit)) : EMPLOYEES,
    "Managerial Skill",
  );
  const data: MSRecord[] = supervisors
    .map((emp): MSRecord | null => {
      const selfEntry = loadMSSelfRatings(emp.id);
      const approvers = loadAllMSApprovers(emp.id);
      const supEntry = approvers.find((a) => a.approverLevel === 2) ?? approvers.find((a) => a.approverLevel === 1);
      if (!selfEntry && !supEntry) return null;
      const ratingKeys = Object.keys(selfEntry?.ratings ?? supEntry?.ratings ?? {});
      return {
        employeeId: emp.id,
        selfStatus: selfEntry ? "Selesai" : "Belum Mulai",
        supervisorStatus: supEntry ? "Selesai" : "Belum Mulai",
        items: ratingKeys.map((no) => ({
          no: Number(no),
          selfScore: selfEntry?.ratings?.[Number(no)] ?? 0,
          supScore: supEntry?.ratings?.[Number(no)] ?? 0,
        })),
        lastUpdated: supEntry?.reviewedDate ?? selfEntry?.submittedAt ?? "-",
      };
    })
    .filter((r): r is MSRecord => Boolean(r));
  const msByEmpId = new Map(data.map((k) => [k.employeeId, k]));

  const divisiOptions = Array.from(
    new Set(
      supervisors
        .filter((e) => unitFilter === "Semua Unit" || e.unit === unitFilter)
        .map((e) => (e.division || "").trim())
        .filter(Boolean),
    ),
  ).sort();
  const deptOptions = Array.from(
    new Set(
      supervisors
        .filter((e) => unitFilter === "Semua Unit" || e.unit === unitFilter)
        .filter((e) => divisiFilter === "Semua Divisi" || (e.division || "").trim() === divisiFilter)
        .map((e) => (e.department || "").trim())
        .filter(Boolean),
    ),
  ).sort();
  const bagianOptions = Array.from(
    new Set(
      supervisors
        .filter((e) => unitFilter === "Semua Unit" || e.unit === unitFilter)
        .filter((e) => divisiFilter === "Semua Divisi" || (e.division || "").trim() === divisiFilter)
        .filter((e) => deptFilter === "Semua Departemen" || (e.department || "").trim() === deptFilter)
        .map((e) => (e.bagian || "").trim())
        .filter((v) => Boolean(v && v !== "-" && v !== "—")),
    ),
  ).sort();

  const rows = supervisors.map((emp) => ({
    emp,
    ms: msByEmpId.get(emp.id),
  })).filter(({ emp }) => {
    const q = search.toLowerCase();
    const matchSearch = !q || emp.name.toLowerCase().includes(q) || emp.id.toLowerCase().includes(q) || emp.unit.toLowerCase().includes(q) || emp.division.toLowerCase().includes(q) || (emp.department ?? "").toLowerCase().includes(q) || (emp.bagian ?? "").toLowerCase().includes(q);
    const matchUnit = unitFilter === "Semua Unit" || emp.unit === unitFilter;
    const matchDiv = divisiFilter === "Semua Divisi" || (emp.division || "").trim() === divisiFilter;
    const matchDept = deptFilter === "Semua Departemen" || (emp.department || "").trim() === deptFilter;
    const matchBagian = bagianFilter === "Semua Bagian" || (emp.bagian || "").trim() === bagianFilter;
    return matchSearch && matchUnit && matchDiv && matchDept && matchBagian;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [search, unitFilter, divisiFilter, deptFilter, bagianFilter]);
  const safePage = Math.min(currentPage, Math.max(1, Math.ceil(rows.length / pageSize)));
  const pagedRows = useMemo(
    () => rows.slice((safePage - 1) * pageSize, safePage * pageSize),
    [rows, safePage, pageSize],
  );

  const hasActiveFilters = unitFilter !== "Semua Unit" || divisiFilter !== "Semua Divisi" || deptFilter !== "Semua Departemen" || bagianFilter !== "Semua Bagian";

  const filteredMS = rows.map((r) => r.ms).filter((r): r is MSRecord => Boolean(r));
  const selfDone  = filteredMS.filter((k) => k.selfStatus === "Selesai").length;
  const supDone   = filteredMS.filter((k) => k.supervisorStatus === "Selesai").length;
  const bothDone  = filteredMS.filter((k) => k.selfStatus === "Selesai" && k.supervisorStatus === "Selesai").length;
  const validFinal = filteredMS.filter((k) => k.supervisorStatus === "Selesai" && k.items.length > 0);
  const avgFinal  = validFinal.length
    ? (validFinal.reduce((s, k) => s + avg(k.items, "supScore"), 0) / validFinal.length).toFixed(2)
    : "—";

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Briefcase className="w-5 h-5 text-purple-600" />
          <h1 className="text-[26px] font-bold text-[#1A284F]">Managerial Skill Monitoring</h1>
          <span className="px-2.5 py-0.5 rounded-full bg-[#1A284F] text-white text-xs font-bold">2026</span>
        </div>
        <p className="text-gray-500 text-sm">Monitor managerial skill assessment — for Supervisor level and above</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {([
          { label: "Total Employees", value: rows.length, sub: "in Managerial Skill scope", tone: "navy" as AnalyticsCardTone, icon: <Users className="w-5 h-5" /> },
          { label: "Self-Assessment Done", value: selfDone, sub: `${Math.max(0, rows.length - selfDone)} not yet complete`, tone: "teal" as AnalyticsCardTone, icon: <Briefcase className="w-5 h-5" /> },
          { label: "Supervisor Assessment Done", value: supDone, sub: `${Math.max(0, rows.length - supDone)} not yet complete`, tone: "plum" as AnalyticsCardTone, icon: <CheckCircle2 className="w-5 h-5" /> },
          { label: "Avg. Final Score", value: avgFinal, sub: `${bothDone} fully completed`, tone: "emerald" as AnalyticsCardTone, icon: <TrendingUp className="w-5 h-5" /> },
        ]).map((s, idx) => (
          <AnalyticsStatCard key={s.label} title={s.label} value={s.value} subtitle={s.sub} icon={s.icon} tone={s.tone} index={idx} />
        ))}
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-3 items-center bg-white border border-gray-200 rounded-2xl px-4 py-3 shadow-sm">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-gray-400 shrink-0" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, division, unit..." className="text-sm outline-none bg-transparent flex-1 text-gray-700 placeholder-gray-400" />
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
        {hasActiveFilters && (
          <button onClick={() => { setUnitFilter("Semua Unit"); setDivisiFilter("Semua Divisi"); setDeptFilter("Semua Departemen"); setBagianFilter("Semua Bagian"); }} className="text-xs text-red-500 hover:text-red-700 underline">Reset filters</button>
        )}
        <span className="ml-auto text-xs text-gray-400">{rows.length} supervisors shown</span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <th className="py-3 px-5">Employee ID</th>
                <th className="py-3 px-5">Employee</th>
                <th className="py-3 px-5">Company Unit</th>
                <th className="py-3 px-5">Division</th>
                <th className="py-3 px-5">Department</th>
                <th className="py-3 px-5">Position</th>
                <th className="py-3 px-5">Self-Assessment</th>
                <th className="py-3 px-5">Supervisor Assessment</th>
                <th className="py-3 px-5 text-center">Self Score</th>
                <th className="py-3 px-5 text-center">Approver 1 Score</th>
                <th className="py-3 px-5 text-center">Approver 2 Score</th>
                <th className="py-3 px-5 text-center">Final Score</th>
                <th className="py-3 px-5">Last Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {pagedRows.map(({ emp, ms }) => {
                const selfSt = STATUS_STYLE[ms?.selfStatus ?? "Belum Mulai"];
                const supSt  = STATUS_STYLE[ms?.supervisorStatus ?? "Belum Mulai"];
                const SelfIcon = selfSt.icon;
                const SupIcon  = supSt.icon;
                const selfAvg    = ms?.items.length ? avg(ms.items, "selfScore") : 0;
                const approver1  = ms?.supervisorStatus === "Selesai" && ms.items.length ? avg(ms.items, "supScore") : 0;
                const approver2  = 0;
                const finalAvg   = ms?.selfStatus === "Selesai" && ms.supervisorStatus === "Selesai" && ms.items.length
                  ? (selfAvg + approver1) / 2 : 0;
                return (
                  <tr key={emp.id} className={emp.isSelf ? "bg-indigo-50/70 hover:bg-indigo-100/60 transition-colors" : "hover:bg-gray-50/60 transition-colors"}>
                    <td className="py-3.5 px-5 text-xs font-semibold text-[#1A284F]">{emp.id || "—"}</td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-gray-800">{emp.name}</p>
                        {emp.isSelf && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                            Data Saya
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-5">
                      <p className="text-sm text-gray-700">{emp.unit}</p>
                    </td>
                    <td className="py-3.5 px-5 text-sm text-gray-700">{emp.division || "—"}</td>
                    <td className="py-3.5 px-5 text-sm text-gray-700">{emp.department || "—"}</td>
                    <td className="py-3.5 px-5 text-sm text-gray-700">{emp.position || "—"}</td>
                    <td className="py-3.5 px-5">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${selfSt.bg}`}>
                        <SelfIcon className="w-3 h-3" />{ms?.selfStatus ?? "Belum Mulai"}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${supSt.bg}`}>
                        <SupIcon className="w-3 h-3" />{ms?.supervisorStatus ?? "Belum Mulai"}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-center"><ScorePill score={selfAvg} label="self" /></td>
                    <td className="py-3.5 px-5 text-center"><ScorePill score={approver1} label="appr. 1" /></td>
                    <td className="py-3.5 px-5 text-center"><ScorePill score={approver2} label="appr. 2" /></td>
                    <td className="py-3.5 px-5 text-center"><ScorePill score={finalAvg} label="final" asPercent /></td>
                    <td className="py-3.5 px-5 text-xs text-gray-500">{ms?.lastUpdated ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <div className="py-16 text-center text-gray-400 text-sm">No data matches the selected filter.</div>}
        <TablePaginationBar
          totalItems={rows.length}
          currentPage={safePage}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
          itemLabel="karyawan"
        />
      </div>

      {/* Avg breakdown */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
        <h3 className="text-sm font-bold text-[#1A284F] mb-4">Avg. Score per Managerial Competency (Supervisor Assessment)</h3>
        <div className="flex flex-wrap gap-6">
          {MS_ITEM_LABELS.map((label, idx) => {
            const no = idx + 1;
            const vals = data.flatMap((k) => k.items.filter((i) => i.no === no && i.supScore > 0).map((i) => i.supScore));
            const a = vals.length ? vals.reduce((x, y) => x + y, 0) / vals.length : 0;
            const color = a >= 4.5 ? "bg-green-500" : a >= 3.5 ? "bg-purple-500" : a >= 2.5 ? "bg-amber-500" : "bg-rose-500";
            return (
              <div key={label} className="flex flex-col gap-1 min-w-[160px]">
                <div className="flex justify-between text-xs text-gray-500 mb-0.5">
                  <span>{label}</span><span className="font-semibold text-gray-700">{a > 0 ? a.toFixed(1) : "—"}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${color}`} style={{ width: a > 0 ? `${(a / 5) * 100}%` : "0%" }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
