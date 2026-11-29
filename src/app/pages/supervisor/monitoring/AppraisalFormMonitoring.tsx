// @refresh reset
import { useEffect, useMemo, useState } from "react";
import { Search, ClipboardList, CheckCircle2, AlertCircle, Clock, TrendingUp, Users } from "lucide-react";
import { AnalyticsStatCard, type AnalyticsCardTone } from "../../../components/AnalyticsStatCard";
import { TablePaginationBar } from "../../../components/TablePaginationBar";
import { SUPERVISOR_TEAM_EMPLOYEES, filterMonitoringByModuleAccess } from "../../hr/monitoring/monitoringData";
import { getActiveUser } from "../../../store/authStore";
import { loadAppraisalSelf, loadAllAppraisalApprovers } from "../../shared/appraisalFormStore";
import { loadWorkflowRecordsByEmployeeMap, normalizeEmployeeId } from "../../shared/appraisalWorkflowStore";
import { useAppraisalRevision } from "../../shared/useAppraisalRevision";

const TEAM_IDS = ["E002", "E011"];
const TEAM_UNIT = "PT. RSUP (Industri)";
const TEAM_DIV  = "Divisi Sumber Daya Manusia";
const TEAM_EMPLOYEES = SUPERVISOR_TEAM_EMPLOYEES;

interface AFRecord {
  employeeId: string;
  selfAssessmentStatus: "Selesai" | "Dalam Proses" | "Belum Mulai";
  supervisorAssessmentStatus: "Selesai" | "Dalam Proses" | "Belum Mulai";
  selfAvgScore: number; approver1Score: number; approver2Score: number; finalScore: number;
  competencies: { name: string; selfScore: number; supScore: number }[];
  lastUpdated: string;
}

const DEPARTMENT_MAP: Record<string, string> = {
  E002: "Dept. Rekrutmen & Seleksi",
  E011: "Dept. Pengembangan SDM",
};

const AF_DATA: AFRecord[] = [];
const _UNUSED_AF_DATA: AFRecord[] = [
  {
    employeeId: "E002",
    selfAssessmentStatus: "Selesai", supervisorAssessmentStatus: "Dalam Proses",
    selfAvgScore: 3.8, approver1Score: 0, approver2Score: 0, finalScore: 0,
    competencies: [
      { name: "Kepemimpinan", selfScore: 3.5, supScore: 0 },
      { name: "Kerja Tim", selfScore: 4.0, supScore: 0 },
      { name: "Komunikasi", selfScore: 3.8, supScore: 0 },
      { name: "Problem Solving", selfScore: 3.7, supScore: 0 },
      { name: "Integritas", selfScore: 4.0, supScore: 0 },
    ],
    lastUpdated: "2026-05-28",
  },
  {
    employeeId: "E011",
    selfAssessmentStatus: "Dalam Proses", supervisorAssessmentStatus: "Belum Mulai",
    selfAvgScore: 0, approver1Score: 0, approver2Score: 0, finalScore: 0,
    competencies: [],
    lastUpdated: "2026-05-15",
  },
];

const ASSESS_STYLE = {
  Selesai:        { bg: "bg-green-100 text-green-700", icon: CheckCircle2 },
  "Dalam Proses": { bg: "bg-amber-100 text-amber-700", icon: Clock },
  "Belum Mulai":  { bg: "bg-gray-100 text-gray-500",  icon: AlertCircle },
};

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

export function SupervisorMonitoringAppraisalForm() {
  useAppraisalRevision();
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
  const [unitFilter, setUnitFilter] = useState("All Units");
  const [divisiFilter, setDivisiFilter] = useState("All Divisions");
  const [deptFilter, setDeptFilter] = useState("All Departments");
  const [bagianFilter, setBagianFilter] = useState("All Bagian");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const activeUser = getActiveUser();
  const average = (values: number[]) => values.length ? values.reduce((sum, score) => sum + score, 0) / values.length : 0;

  const allowedTeamEmployees = useMemo(
    () => filterMonitoringByModuleAccess(TEAM_EMPLOYEES, "Appraisals Form"),
    [tick],
  );
  const unitOptions = useMemo(
    () => Array.from(new Set(allowedTeamEmployees.map((e) => e.unit).filter(Boolean))).sort(),
    [allowedTeamEmployees],
  );
  const divisiOptions = useMemo(
    () =>
      Array.from(
        new Set(
          allowedTeamEmployees
            .filter((e) => unitFilter === "All Units" || e.unit === unitFilter)
            .map((e) => (e.division || "").trim())
            .filter(Boolean),
        ),
      ).sort(),
    [allowedTeamEmployees, unitFilter],
  );
  const deptOptions = useMemo(
    () =>
      Array.from(
        new Set(
          allowedTeamEmployees
            .filter((e) => unitFilter === "All Units" || e.unit === unitFilter)
            .filter((e) => divisiFilter === "All Divisions" || (e.division || "").trim() === divisiFilter)
            .map((e) => (e.department || "").trim())
            .filter(Boolean),
        ),
      ).sort(),
    [allowedTeamEmployees, unitFilter, divisiFilter],
  );
  const bagianOptions = useMemo(
    () =>
      Array.from(
        new Set(
          allowedTeamEmployees
            .filter((e) => unitFilter === "All Units" || e.unit === unitFilter)
            .filter((e) => divisiFilter === "All Divisions" || (e.division || "").trim() === divisiFilter)
            .filter((e) => deptFilter === "All Departments" || (e.department || "").trim() === deptFilter)
            .map((e) => (e.bagian || "").trim())
            .filter((v) => Boolean(v && v !== "-" && v !== "—")),
        ),
      ).sort(),
    [allowedTeamEmployees, unitFilter, divisiFilter, deptFilter],
  );
  const allRows = useMemo(() => {
    const wfByEmp = loadWorkflowRecordsByEmployeeMap();
    return allowedTeamEmployees.map((emp) => {
      const normId = normalizeEmployeeId(emp.id);
      const self = loadAppraisalSelf(emp.id);
      const approvers = loadAllAppraisalApprovers(emp.id);
      const wfRec = (wfByEmp.get(normId) ?? []).find(
        (w) => w.year === "2026" && w.module === "Appraisal Form" && w.phase === "measurement",
      );
    const first = approvers.find((entry) => entry.approverLevel === 1);
    const second = approvers.find((entry) => entry.approverLevel === 2);
    const selfValues = self
      ? self.forms.flatMap((form) => {
          const vals = Object.values(form.ratings).map(Number).filter((v) => v > 0);
          return vals.length > 0 ? vals : form.avgScore > 0 ? [form.avgScore] : [];
        })
      : [];
    const a1Values = first
      ? first.forms.flatMap((form) => Object.values(form.ratings))
      : Object.values(wfRec?.assessments.approver1?.ratings ?? {});
    const a2Values = second
      ? second.forms.flatMap((form) => Object.values(form.ratings))
      : Object.values(wfRec?.assessments.approver2?.ratings ?? {});
    const selfAvgScore = average(selfValues);
    const approver1Score = average(a1Values);
    const approver2Score = average(a2Values);
    const selfDoneStatus: AFRecord["selfAssessmentStatus"] =
      self?.submitted || wfRec
        ? "Selesai"
        : selfValues.length > 0
        ? "Dalam Proses"
        : "Belum Mulai";
    const supDoneStatus: AFRecord["supervisorAssessmentStatus"] =
      a2Values.length > 0
        ? "Selesai"
        : a1Values.length > 0
        ? "Dalam Proses"
        : "Belum Mulai";
    const finalScore =
      a2Values.length > 0
        ? approver2Score
        : a1Values.length > 0
        ? approver1Score
        : 0;
    const af: AFRecord = {
      employeeId: emp.id,
      selfAssessmentStatus: selfDoneStatus,
      supervisorAssessmentStatus: supDoneStatus,
      selfAvgScore,
      approver1Score,
      approver2Score,
      finalScore,
      competencies: [],
      lastUpdated:
        second?.reviewedDate ??
        wfRec?.decisions.approver2?.date ??
        first?.reviewedDate ??
        wfRec?.decisions.approver1?.date ??
        self?.submittedAt ??
        wfRec?.submittedDate ??
        "—",
    };
    return { emp, af };
    });
  }, [allowedTeamEmployees, tick]);
  const rows = useMemo(
    () =>
      allRows.filter(({ emp }) => {
        if (unitFilter !== "All Units" && emp.unit !== unitFilter) return false;
        if (divisiFilter !== "All Divisions" && (emp.division || "").trim() !== divisiFilter) return false;
        if (deptFilter !== "All Departments" && (emp.department || "").trim() !== deptFilter) return false;
        if (bagianFilter !== "All Bagian" && (emp.bagian || "").trim() !== bagianFilter) return false;
        if (!search) return true;
        const q = search.toLowerCase();
        return emp.name.toLowerCase().includes(q) || emp.id.toLowerCase().includes(q) || emp.unit.toLowerCase().includes(q) || (emp.division || "").toLowerCase().includes(q) || (emp.department || "").toLowerCase().includes(q) || (emp.bagian || "").toLowerCase().includes(q);
      }),
    [allRows, search, unitFilter, divisiFilter, deptFilter, bagianFilter],
  );
  const filteredAF = useMemo(() => rows.map((r) => r.af), [rows]);
  const data = filteredAF;
  useEffect(() => {
    setCurrentPage(1);
  }, [search, unitFilter, divisiFilter, deptFilter, bagianFilter]);
  const hasActiveFilters =
    unitFilter !== "All Units" ||
    divisiFilter !== "All Divisions" ||
    deptFilter !== "All Departments" ||
    bagianFilter !== "All Bagian";
  const safePage = Math.min(currentPage, Math.max(1, Math.ceil(rows.length / pageSize)));
  const pagedRows = useMemo(
    () => rows.slice((safePage - 1) * pageSize, safePage * pageSize),
    [rows, safePage, pageSize],
  );

  const selfDone  = filteredAF.filter((k) => k.selfAssessmentStatus === "Selesai").length;
  const supDone   = filteredAF.filter((k) => k.supervisorAssessmentStatus === "Selesai").length;
  const bothDone  = filteredAF.filter((k) => k.selfAssessmentStatus === "Selesai" && k.supervisorAssessmentStatus === "Selesai").length;
  const validScores = filteredAF.filter((k) => k.finalScore > 0);
  const avgFinal  = validScores.length ? (validScores.reduce((s, k) => s + k.finalScore, 0) / validScores.length).toFixed(2) : "—";

  return (
    <div className="w-full flex flex-col gap-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <ClipboardList className="w-5 h-5 text-green-600" />
          <h1 className="text-[26px] font-bold text-[#1A284F]">Appraisal Form Monitoring</h1>
          <span className="px-2.5 py-0.5 rounded-full bg-[#1A284F] text-white text-xs font-bold">2026</span>
          <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">My Team</span>
        </div>
        <p className="text-gray-500 text-sm">
          {unitOptions.length > 1
            ? `${unitOptions.length} Unit Usaha (${unitOptions.join(", ")})`
            : `${activeUser.company || TEAM_UNIT}${activeUser.division ? ` · ${activeUser.division}` : ""}`}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {([
          { label: "Total Employees", value: rows.length, sub: "in Appraisal Form scope", tone: "navy" as AnalyticsCardTone, icon: <Users className="w-5 h-5" /> },
          { label: "Self-Assessment Done", value: selfDone, sub: `${Math.max(0, rows.length - selfDone)} not yet complete`, tone: "teal" as AnalyticsCardTone, icon: <ClipboardList className="w-5 h-5" /> },
          { label: "Supervisor Assessment Done", value: supDone, sub: `${Math.max(0, rows.length - supDone)} not yet complete`, tone: "plum" as AnalyticsCardTone, icon: <CheckCircle2 className="w-5 h-5" /> },
          { label: "Avg. Final Score", value: avgFinal, sub: `${bothDone} fully completed`, tone: "emerald" as AnalyticsCardTone, icon: <TrendingUp className="w-5 h-5" /> },
        ]).map((s, idx) => (
          <AnalyticsStatCard key={s.label} title={s.label} value={s.value} subtitle={s.sub} icon={s.icon} tone={s.tone} index={idx} />
        ))}
      </div>

      <div className="flex flex-wrap gap-3 items-center bg-white border border-gray-200 rounded-2xl px-4 py-3 shadow-sm">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-gray-400 shrink-0" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name..." className="text-sm outline-none bg-transparent flex-1 text-gray-700 placeholder-gray-400" />
        </div>
        {unitOptions.length > 1 && (
          <select
            value={unitFilter}
            onChange={(e) => { setUnitFilter(e.target.value); setDivisiFilter("All Divisions"); setDeptFilter("All Departments"); setBagianFilter("All Bagian"); }}
            className="border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#1A284F] bg-gray-50 focus:outline-none focus:border-[#1A284F]"
          >
            <option value="All Units">Semua Unit Usaha ({unitOptions.length})</option>
            {unitOptions.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        )}
        <select value={divisiFilter} onChange={(e) => { setDivisiFilter(e.target.value); setDeptFilter("All Departments"); setBagianFilter("All Bagian"); }} className="border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-medium text-gray-700 bg-white focus:outline-none focus:border-[#1A284F]">
          <option value="All Divisions">Semua Divisi</option>
          {divisiOptions.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); setBagianFilter("All Bagian"); }} className="border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-medium text-gray-700 bg-white focus:outline-none focus:border-[#1A284F]">
          <option value="All Departments">Semua Departemen</option>
          {deptOptions.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={bagianFilter} onChange={(e) => setBagianFilter(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-medium text-gray-700 bg-white focus:outline-none focus:border-[#1A284F]">
          <option value="All Bagian">Semua Bagian</option>
          {bagianOptions.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
        {hasActiveFilters && (
          <button type="button" onClick={() => { setUnitFilter("All Units"); setDivisiFilter("All Divisions"); setDeptFilter("All Departments"); setBagianFilter("All Bagian"); }} className="text-xs text-red-500 hover:text-red-700 underline">Reset filters</button>
        )}
        <span className="ml-auto text-xs text-gray-400">{rows.length} members shown</span>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <th className="py-3 px-5 text-center w-10">No.</th>
                <th className="py-3 px-5">Employee ID</th>
                <th className="py-3 px-5">Employee Name</th>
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
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {pagedRows.map(({ emp, af }, rowIdx) => {
                const globalIdx = (safePage - 1) * pageSize + rowIdx;
                const selfSt = ASSESS_STYLE[af.selfAssessmentStatus];
                const supSt  = ASSESS_STYLE[af.supervisorAssessmentStatus];
                return (
                  <tr key={emp.id} className={emp.isSelf ? "bg-indigo-50/70 hover:bg-indigo-100/60 transition-colors" : "hover:bg-gray-50/60 transition-colors"}>
                    <td className="py-3.5 px-5 text-center text-xs font-semibold text-gray-400">{globalIdx + 1}</td>
                    <td className="py-3.5 px-5">
                      <span className="text-[11px] font-mono font-semibold text-[#1A284F] bg-[#1A284F]/8 px-1.5 py-0.5 rounded">{emp.id}</span>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-gray-800 whitespace-nowrap">{emp.name}</p>
                        {emp.isSelf && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                            Data Saya
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-5">
                      <p className="text-sm text-gray-700 whitespace-nowrap">{emp.unit}</p>
                    </td>
                    <td className="py-3.5 px-5">
                      <p className="text-sm text-gray-700 whitespace-nowrap">{emp.division}</p>
                    </td>
                    <td className="py-3.5 px-5">
                      <p className="text-sm text-gray-700 whitespace-nowrap">{emp.department ?? DEPARTMENT_MAP[emp.id] ?? "—"}</p>
                    </td>
                    <td className="py-3.5 px-5">
                      <p className="text-sm text-gray-700 whitespace-nowrap">{emp.position}</p>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${selfSt.bg}`}>
                        <selfSt.icon className="w-3 h-3" />{af.selfAssessmentStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${supSt.bg}`}>
                        <supSt.icon className="w-3 h-3" />{af.supervisorAssessmentStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-center"><ScorePill score={af.selfAvgScore} label="self" /></td>
                    <td className="py-3.5 px-5 text-center"><ScorePill score={af.approver1Score} label="appr. 1" /></td>
                    <td className="py-3.5 px-5 text-center"><ScorePill score={af.approver2Score} label="appr. 2" /></td>
                    <td className="py-3.5 px-5 text-center"><ScorePill score={af.finalScore} label="final" asPercent /></td>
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

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
        <h3 className="text-sm font-bold text-[#1A284F] mb-4">Avg. Score per Competency (Supervisor Assessment)</h3>
        <div className="flex flex-wrap gap-6">
          {["Kepemimpinan", "Kerja Tim", "Komunikasi", "Problem Solving", "Integritas"].map((comp) => {
            const vals = data.flatMap((k) => k.competencies.filter((c) => c.name === comp && c.supScore > 0).map((c) => c.supScore));
            const avg = vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
            const color = avg >= 4.5 ? "bg-green-500" : avg >= 3.5 ? "bg-blue-500" : avg >= 2.5 ? "bg-amber-500" : "bg-rose-500";
            return (
              <div key={comp} className="flex flex-col gap-1 min-w-[120px]">
                <div className="flex justify-between text-xs text-gray-500 mb-0.5">
                  <span>{comp}</span><span className="font-semibold text-gray-700">{avg > 0 ? avg.toFixed(1) : "—"}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${color}`} style={{ width: avg > 0 ? `${(avg / 5) * 100}%` : "0%" }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
