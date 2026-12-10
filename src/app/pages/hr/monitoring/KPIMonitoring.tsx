import { useEffect, useMemo, useState } from "react";
import { Search, TrendingUp, CheckCircle2, AlertCircle, Clock, Filter, Users, FileText, ListChecks } from "lucide-react";
import { AnalyticsStatCard, type AnalyticsCardTone } from "../../../components/AnalyticsStatCard";
import { TablePaginationBar } from "../../../components/TablePaginationBar";
import { MonitoringKpiViewDialog } from "../../../components/MonitoringKpiViewDialog";
import { EMPLOYEES, COMPANY_UNITS, filterMonitoringByModuleAccess } from "./monitoringData";
import { deriveFourStepDisplayStatus, getKpiMonthStatuses, loadWorkflowRecordsByEmployeeMap, normalizeEmployeeId, type WorkflowRecord } from "../../shared/appraisalWorkflowStore";

const countValidatedKpiMonths = (employeeId: string) =>
  getKpiMonthStatuses(employeeId).filter((m) => m.state === "validated").length;
import { dateToSortableKey, normalizeDateDDMMYYYY } from "../../../utils/dateFormat";
import { evaluateEmployeeKPITracking, getEmployeeRcaMonitoringStats } from "../../employee/KPIPage";

// ─── Mock KPI data per employee ───────────────────────────────────────────────

type KPIWorkflowStatus =
  | "Unsubmitted"
  | "Tracking Progress"
  | "Pending-Check"
  | "Pending-Approver 1"
  | "Pending-Approver 2"
  | "Pending-Validate"
  | "Revision"
  | "Validated";

interface KPIRecord {
  employeeId: string;
  totalKPI: number;
  submittedKPI: number;
  avgAchievement: number; // percent
  perspektifBreakdown: { name: string; avg: number }[];
  rcaRequired: number;
  rcaCompleted: number;
  status: KPIWorkflowStatus;
  measurementStatus: KPIWorkflowStatus;
  lastUpdated: string;
}

const KPI_DATA: KPIRecord[] = [];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const STATUS_STYLE: Record<string, { bg: string; icon: React.ElementType }> = {
  "Unsubmitted":        { bg: "bg-gray-100 text-gray-500",    icon: AlertCircle },
  "Tracking Progress":  { bg: "bg-sky-100 text-sky-700",      icon: Clock },
  "Pending-Check":      { bg: "bg-amber-100 text-amber-700",  icon: Clock },
  "Pending-Approver 1": { bg: "bg-amber-100 text-amber-700",  icon: Clock },
  "Pending-Approver 2": { bg: "bg-sky-100 text-sky-700",      icon: Clock },
  "Pending-Validate":   { bg: "bg-indigo-100 text-indigo-700",icon: Clock },
  "Revision":           { bg: "bg-orange-100 text-orange-700",icon: AlertCircle },
  "Validated":          { bg: "bg-green-100 text-green-700",  icon: CheckCircle2 },
};

function resolveKpiPhaseStatus(rec?: WorkflowRecord): KPIWorkflowStatus {
  return deriveFourStepDisplayStatus(rec);
}

function AchievementBar({ value }: { value: number }) {
  const achieved = value >= 100;
  const barColor  = value === 0 ? "bg-gray-200" : achieved ? "bg-green-500" : "bg-rose-500";
  const textColor = value === 0 ? "text-gray-400" : achieved ? "text-green-700" : "text-rose-600";
  return (
    <div className="flex items-center gap-2 min-w-[120px]">
      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${Math.min(value, 100)}%` }} />
      </div>
      <span className={`text-xs font-semibold w-10 text-right ${textColor}`}>{value > 0 ? `${value}%` : "—"}</span>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function HRMonitoringKPI({ lockedUnits }: { lockedUnits?: string[] } = {}) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const onRefresh = () => setTick((t) => t + 1);
    window.addEventListener("appraisal-updated", onRefresh);
    window.addEventListener("pa-auth-updated", onRefresh);
    window.addEventListener("pa-db-hydrated", onRefresh);
    window.addEventListener("storage", onRefresh);
    return () => {
      window.removeEventListener("appraisal-updated", onRefresh);
      window.removeEventListener("pa-auth-updated", onRefresh);
      window.removeEventListener("pa-db-hydrated", onRefresh);
      window.removeEventListener("storage", onRefresh);
    };
  }, []);
  const [search, setSearch] = useState("");
  const [unitFilter, setUnitFilter] = useState("Semua Unit");
  const [divisiFilter, setDivisiFilter] = useState("Semua Divisi");
  const [deptFilter, setDeptFilter] = useState("Semua Departemen");
  const [bagianFilter, setBagianFilter] = useState("Semua Bagian");
  const [statusFilter, setStatusFilter] = useState("Semua Status");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [viewDetail, setViewDetail] = useState<{ employeeId: string; employeeName: string; view: "kpi" | "rca" } | null>(null);

  const filteredEmployees = useMemo(
    () =>
      filterMonitoringByModuleAccess(
        lockedUnits ? EMPLOYEES.filter((e) => lockedUnits.includes(e.unit)) : EMPLOYEES,
        "KPI (Setting/Measurement)",
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lockedUnits?.join(","), tick],
  );

  const allRows = useMemo(() => {
    const wfByEmp = loadWorkflowRecordsByEmployeeMap();
    return filteredEmployees.map((emp) => {
      const normId = normalizeEmployeeId(emp.id);
      const empRecs = wfByEmp.get(normId) ?? [];
      const wfSet = empRecs.find((w) => w.year === "2026" && w.module === "KPI" && w.phase === "setting");
      const wfMeas = empRecs.find((w) => w.year === "2026" && w.module === "KPI" && w.phase === "measurement");
    const evalKpi = evaluateEmployeeKPITracking(emp.id);
    const rcaStats = getEmployeeRcaMonitoringStats(emp.id);
    const settingStatus = resolveKpiPhaseStatus(wfSet);
    const measurementStatus = resolveKpiMeasurementStatus(emp.id, wfMeas);
    const hasAny = Boolean(wfSet || wfMeas || evalKpi.hasAnyTrackingData || rcaStats.required > 0);
    const latestKpiDate = [
      wfMeas?.decisions.validator?.date,
      wfMeas?.decisions.approver2?.date,
      wfMeas?.decisions.approver1?.date,
      wfMeas?.decisions.checker?.date,
      wfMeas?.submittedDate,
      wfSet?.decisions.validator?.date,
      wfSet?.decisions.approver2?.date,
      wfSet?.decisions.approver1?.date,
      wfSet?.decisions.checker?.date,
      wfSet?.submittedDate,
    ]
      .filter((d): d is string => Boolean(d && d !== "-" && d !== "—"))
      .sort((a, b) => dateToSortableKey(a).localeCompare(dateToSortableKey(b)))
      .pop();
    const kpi: KPIRecord = hasAny
      ? {
          employeeId: emp.id,
          totalKPI: evalKpi.totalKPI,
          submittedKPI: evalKpi.trackedKpiCount,
          avgAchievement: evalKpi.ytdScore > 0 ? Math.round(evalKpi.ytdScore) : 0,
          perspektifBreakdown: [],
          rcaRequired: rcaStats.required,
          rcaCompleted: rcaStats.completed,
          status: settingStatus,
          measurementStatus,
          lastUpdated: normalizeDateDDMMYYYY(latestKpiDate),
        }
      : {
          employeeId: emp.id,
          totalKPI: 0,
          submittedKPI: 0,
          avgAchievement: 0,
          perspektifBreakdown: [],
          rcaRequired: 0,
          rcaCompleted: 0,
          status: "Unsubmitted",
          measurementStatus: "Unsubmitted",
          lastUpdated: "-",
        };
      return { emp, kpi };
    });
  }, [filteredEmployees, tick]);
  const divisiOptions = useMemo(
    () =>
      Array.from(
        new Set(
          filteredEmployees
            .filter((e) => unitFilter === "Semua Unit" || e.unit === unitFilter)
            .map((e) => (e.division || "").trim())
            .filter(Boolean),
        ),
      ).sort(),
    [filteredEmployees, unitFilter],
  );
  const deptOptions = useMemo(
    () =>
      Array.from(
        new Set(
          filteredEmployees
            .filter((e) => unitFilter === "Semua Unit" || e.unit === unitFilter)
            .filter((e) => divisiFilter === "Semua Divisi" || (e.division || "").trim() === divisiFilter)
            .map((e) => (e.department || "").trim())
            .filter(Boolean),
        ),
      ).sort(),
    [filteredEmployees, unitFilter, divisiFilter],
  );
  const bagianOptions = useMemo(
    () =>
      Array.from(
        new Set(
          filteredEmployees
            .filter((e) => unitFilter === "Semua Unit" || e.unit === unitFilter)
            .filter((e) => divisiFilter === "Semua Divisi" || (e.division || "").trim() === divisiFilter)
            .filter((e) => deptFilter === "Semua Departemen" || (e.department || "").trim() === deptFilter)
            .map((e) => (e.bagian || "").trim())
            .filter((v) => Boolean(v && v !== "-" && v !== "—")),
        ),
      ).sort(),
    [filteredEmployees, unitFilter, divisiFilter, deptFilter],
  );

  const rows = useMemo(() => {
    const q = search.toLowerCase();
    return allRows.filter(({ emp, kpi }) => {
      const matchSearch =
        !q ||
        emp.name.toLowerCase().includes(q) ||
        emp.id.toLowerCase().includes(q) ||
        emp.unit.toLowerCase().includes(q) ||
        emp.division.toLowerCase().includes(q) ||
        (emp.department ?? "").toLowerCase().includes(q) ||
        (emp.bagian ?? "").toLowerCase().includes(q);
      const matchUnit = unitFilter === "Semua Unit" || emp.unit === unitFilter;
      const matchDiv = divisiFilter === "Semua Divisi" || (emp.division || "").trim() === divisiFilter;
      const matchDept = deptFilter === "Semua Departemen" || (emp.department || "").trim() === deptFilter;
      const matchBagian = bagianFilter === "Semua Bagian" || (emp.bagian || "").trim() === bagianFilter;
      const matchStatus =
        statusFilter === "Semua Status" ||
        statusFilter === "All Status" ||
        kpi.status === statusFilter ||
        kpi.measurementStatus === statusFilter;
      return matchSearch && matchUnit && matchDiv && matchDept && matchBagian && matchStatus;
    });
  }, [allRows, search, unitFilter, divisiFilter, deptFilter, bagianFilter, statusFilter]);

  // Summary card selalu mengikuti hasil filter aktif (rows)
  const filteredKPI = useMemo(() => rows.map((r) => r.kpi), [rows]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, unitFilter, divisiFilter, deptFilter, bagianFilter, statusFilter]);

  const safePage = Math.min(currentPage, Math.max(1, Math.ceil(rows.length / pageSize)));
  const pagedRows = useMemo(
    () => rows.slice((safePage - 1) * pageSize, safePage * pageSize),
    [rows, safePage, pageSize],
  );

  const hasActiveFilters =
    unitFilter !== "Semua Unit" ||
    divisiFilter !== "Semua Divisi" ||
    deptFilter !== "Semua Departemen" ||
    bagianFilter !== "Semua Bagian" ||
    (statusFilter !== "Semua Status" && statusFilter !== "All Status");

  const totalSubmitted = filteredKPI.filter((k) => k.status === "Validated").length;
  const totalDraft     = filteredKPI.filter((k) => k.status !== "Unsubmitted" && k.status !== "Validated").length;
  const totalBlm       = filteredKPI.filter((k) => k.status === "Unsubmitted").length;
  const avgKPIList     = filteredKPI.filter((k) => k.avgAchievement > 0);
  const avgAch         = avgKPIList.length ? Math.round(avgKPIList.reduce((s, k) => s + k.avgAchievement, 0) / avgKPIList.length) : 0;
  const rcaPending     = filteredKPI.reduce((s, k) => s + (k.rcaRequired - k.rcaCompleted), 0);

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <h1 className="text-[26px] font-bold text-[#1A284F]">KPI Monitoring</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-[#1A284F] text-white text-xs font-bold">2026</span>
          </div>
          <p className="text-gray-500 text-sm">Monitor KPI achievement of all employees — Mid-Year Measurement</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {([
          { label: "Total Employees", value: rows.length, sub: "in KPI module scope", tone: "navy" as AnalyticsCardTone, icon: <Users className="w-5 h-5" /> },
          { label: "Submitted", value: totalSubmitted, sub: `${totalDraft} draft · ${totalBlm} not started`, tone: "emerald" as AnalyticsCardTone, icon: <CheckCircle2 className="w-5 h-5" /> },
          { label: "Avg. Achievement", value: `${avgAch}%`, sub: "across all active KPIs", tone: "teal" as AnalyticsCardTone, icon: <TrendingUp className="w-5 h-5" /> },
          { label: "Pending RCA", value: rcaPending, sub: "requires follow-up", tone: "rose" as AnalyticsCardTone, icon: <AlertCircle className="w-5 h-5" /> },
        ]).map((s, idx) => (
          <AnalyticsStatCard key={s.label} title={s.label} value={s.value} subtitle={s.sub} icon={s.icon} tone={s.tone} index={idx} />
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center bg-white border border-gray-200 rounded-2xl px-4 py-3 shadow-sm">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-gray-400 shrink-0" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, division, unit..." className="text-sm outline-none bg-transparent flex-1 text-gray-700 placeholder-gray-400" />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-gray-400" />
          <select
            value={unitFilter}
            onChange={(e) => {
              setUnitFilter(e.target.value);
              setDivisiFilter("Semua Divisi");
              setDeptFilter("Semua Departemen");
              setBagianFilter("Semua Bagian");
            }}
            className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-600 cursor-pointer"
          >
            <option value="Semua Unit">Semua Unit</option>
            {(lockedUnits ?? COMPANY_UNITS).map((u) => <option key={u}>{u}</option>)}
          </select>
        </div>
        <select
          value={divisiFilter}
          onChange={(e) => {
            setDivisiFilter(e.target.value);
            setDeptFilter("Semua Departemen");
            setBagianFilter("Semua Bagian");
          }}
          className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-600 cursor-pointer"
        >
          <option value="Semua Divisi">Semua Divisi</option>
          {divisiOptions.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <select
          value={deptFilter}
          onChange={(e) => {
            setDeptFilter(e.target.value);
            setBagianFilter("Semua Bagian");
          }}
          className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-600 cursor-pointer"
        >
          <option value="Semua Departemen">Semua Departemen</option>
          {deptOptions.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <select
          value={bagianFilter}
          onChange={(e) => setBagianFilter(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-600 cursor-pointer"
        >
          <option value="Semua Bagian">Semua Bagian</option>
          {bagianOptions.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
        <div className="flex items-center gap-2">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-600 cursor-pointer">
            {["All Status", "Unsubmitted", "Tracking Progress", "Pending-Check", "Pending-Approver 1", "Pending-Approver 2", "Pending-Validate", "Revision", "Validated"].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        {hasActiveFilters && (
          <button
            onClick={() => {
              setUnitFilter("Semua Unit");
              setDivisiFilter("Semua Divisi");
              setDeptFilter("Semua Departemen");
              setBagianFilter("Semua Bagian");
              setStatusFilter("Semua Status");
            }}
            className="text-xs text-red-500 hover:text-red-700 underline"
          >
            Reset filters
          </button>
        )}
        <span className="ml-auto text-xs text-gray-400">{rows.length} employees shown</span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <th className="py-3 px-5 text-center">Action</th>
                <th className="py-3 px-5">Employee ID</th>
                <th className="py-3 px-5">Employee</th>
                <th className="py-3 px-5">Company Unit</th>
                <th className="py-3 px-5">Division</th>
                <th className="py-3 px-5">Department</th>
                <th className="py-3 px-5">Position</th>
                <th className="py-3 px-5 text-center">Total KPI</th>
                <th className="py-3 px-5 text-center">Months Submitted</th>
                <th className="py-3 px-5">Avg. Achievement</th>
                <th className="py-3 px-5 text-center">RCA Req.</th>
                <th className="py-3 px-5 text-center">RCA Done</th>
                <th className="py-3 px-5">KPI Setting Status</th>
                <th className="py-3 px-5">KPI Measurement Status</th>
                <th className="py-3 px-5">Last Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {pagedRows.map(({ emp, kpi }) => {
                const st = STATUS_STYLE[kpi.status] ?? STATUS_STYLE["Unsubmitted"];
                const Icon = st.icon;
                const mst = STATUS_STYLE[kpi.measurementStatus] ?? STATUS_STYLE["Unsubmitted"];
                const MIcon = mst.icon;
                return (
                  <tr key={emp.id} className={emp.isSelf ? "bg-indigo-50/70 hover:bg-indigo-100/60 transition-colors" : "hover:bg-gray-50/60 transition-colors"}>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-center gap-1.5 whitespace-nowrap">
                        <button type="button" onClick={() => setViewDetail({ employeeId: emp.id, employeeName: emp.name, view: "kpi" })} className="inline-flex items-center gap-1 rounded-lg bg-[#1A284F] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#243869]" aria-label={`View KPI Setting ${emp.name}`}>
                          <ListChecks className="h-3 w-3" /> KPI
                        </button>
                        <button type="button" onClick={() => setViewDetail({ employeeId: emp.id, employeeName: emp.name, view: "rca" })} className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 hover:bg-rose-100" aria-label={`View RCA ${emp.name}`}>
                          <FileText className="h-3 w-3" /> RCA
                        </button>
                      </div>
                    </td>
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
                    <td className="py-3.5 px-5 text-center text-sm font-medium text-gray-700">{kpi.totalKPI}</td>
                    <td className="py-3.5 px-5 text-center text-sm font-medium text-gray-700" title="Bulan KPI Tracking yang sudah Validated">{countValidatedKpiMonths(kpi.employeeId)}/12</td>
                    <td className="py-3.5 px-5"><AchievementBar value={kpi.avgAchievement} /></td>
                    <td className="py-3.5 px-5 text-center">
                      <span className={`text-sm font-semibold ${kpi.rcaRequired > 0 ? "text-rose-600" : "text-gray-400"}`}>{kpi.rcaRequired}</span>
                    </td>
                    <td className="py-3.5 px-5 text-center">
                      {kpi.rcaRequired > 0 ? (
                        <span className={`text-sm font-semibold ${kpi.rcaCompleted === kpi.rcaRequired ? "text-green-600" : "text-amber-600"}`}>
                          {kpi.rcaCompleted}/{kpi.rcaRequired}
                        </span>
                      ) : <span className="text-gray-300 text-sm">—</span>}
                    </td>
                    <td className="py-3.5 px-5">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${st.bg}`}>
                        <Icon className="w-3 h-3" />
                        {kpi.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${mst.bg}`}>
                        <MIcon className="w-3 h-3" />
                        {kpi.measurementStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-xs text-gray-500">{kpi.lastUpdated}</td>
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
      </div>

      {viewDetail && <MonitoringKpiViewDialog {...viewDetail} onClose={() => setViewDetail(null)} />}

      {/* Perspektif breakdown legend */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
        <h3 className="text-sm font-bold text-[#1A284F] mb-4">Avg. Achievement by Perspective</h3>
        <div className="flex flex-wrap gap-6">
          {["Finansial", "Proses", "EHS", "Customer", "L&G"].map((p) => {
            const vals = (filteredKPI.length ? filteredKPI : KPI_DATA).flatMap((k) => k.perspektifBreakdown.filter((b) => b.name === p).map((b) => b.avg));
            const avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
            const color = avg >= 90 ? "bg-green-500" : avg >= 75 ? "bg-blue-500" : avg >= 60 ? "bg-amber-500" : "bg-rose-500";
            return (
              <div key={p} className="flex flex-col gap-1 min-w-[100px]">
                <div className="flex justify-between text-xs text-gray-500 mb-0.5">
                  <span>{p}</span><span className="font-semibold text-gray-700">{avg}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${color}`} style={{ width: `${avg}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
function resolveKpiMeasurementStatus(empId: string, rec?: WorkflowRecord): KPIWorkflowStatus {
  const disp = deriveFourStepDisplayStatus(rec);
  if (disp === "Revision") return "Revision";
  const evalKpi = evaluateEmployeeKPITracking(empId);
  if (!rec && !evalKpi.hasAnyTrackingData) {
    return "Unsubmitted";
  }
  // Selama bulan tracking belum genap 12 bulan (Jan–Des), statusnya Tracking Progress
  if (!evalKpi.isFullYearMonthsComplete) {
    return "Tracking Progress";
  }
  if (!rec) {
    return "Tracking Progress";
  }
  return disp;
}
