import { useEffect, useState } from "react";
import { KPIContent } from "./SettingApprovalDrawer";
import { UnifiedRCADetailTable } from "./UnifiedRCADetailTable";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";
import { loadRCASubmissions } from "../pages/shared/rcaStore";
import { getActiveUser, loadManagedUsers } from "../store/authStore";
import { normalizeEmployeeId } from "../pages/shared/appraisalWorkflowStore";
import { canViewerSeeConfidentialNetProfit, isRsupGroupCompanyUnit } from "../store/rsupPersonalSectionAStore";

export function MonitoringKpiViewDialog({
  employeeId,
  employeeName,
  view,
  onClose,
}: {
  employeeId: string;
  employeeName: string;
  view: "kpi" | "rca";
  onClose: () => void;
}) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const refresh = () => setTick((value) => value + 1);
    window.addEventListener("pa-db-hydrated", refresh);
    window.addEventListener("appraisal-updated", refresh);
    return () => {
      window.removeEventListener("pa-db-hydrated", refresh);
      window.removeEventListener("appraisal-updated", refresh);
    };
  }, []);

  const owner = loadManagedUsers().find(
    (user) => normalizeEmployeeId(user.employeeId) === normalizeEmployeeId(employeeId),
  );
  const hideNetProfit = Boolean(
    (!owner || isRsupGroupCompanyUnit(owner.company)) && !canViewerSeeConfidentialNetProfit(getActiveUser(), "measurement"),
  );
  const submissions = view === "rca"
    ? loadRCASubmissions(employeeId).filter(
        (item) => !hideNetProfit || !/net\s*profit/i.test(item.kpiIndicator || ""),
      )
    : [];

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="flex h-[90vh] w-[96vw] max-w-none flex-col gap-0 overflow-hidden p-0 sm:max-w-[96vw]">
        <div className="border-b border-gray-200 bg-slate-50 px-6 py-4 pr-12">
          <DialogTitle className="text-lg font-bold text-[#1A284F]">
            {view === "kpi" ? "KPI Setting" : "Root Cause Analysis (RCA)"}
          </DialogTitle>
          <DialogDescription className="mt-1 text-sm text-gray-500">
            {employeeName} · {employeeId}
          </DialogDescription>
        </div>
        <div className="min-h-0 flex-1 overflow-auto p-6">
          {view === "kpi" ? (
            <KPIContent employeeId={employeeId} />
          ) : submissions.length > 0 ? (
            <UnifiedRCADetailTable submissions={submissions} />
          ) : (
            <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 py-12 text-center text-sm text-gray-500">
              Tidak ada data RCA yang tersedia.
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
