import React, { useEffect, useState } from "react";
import { RevisionNoteText } from "./RevisionNoteText";
import {
  canCheckerHandleCompanyUnit,
  findHrIcfValidatorUser,
  findHrUnitCheckerUserForCompany,
  getActiveUser,
  loadManagedUsers,
  resolvePersonalFourStepProfile,
  shouldBypassCheckerForSubmission,
  type ManagedUser,
} from "../store/authStore";
import {
  evaluateFourStepWorkflowState,
  findBestWorkflowRecordForEmployee,
  loadWorkflowRecords,
  normalizeEmployeeId,
} from "../pages/shared/appraisalWorkflowStore";
import { normalizeDateDDMMYYYY } from "../utils/dateFormat";

export type StatusBarModule =
  | "KPI"
  | "SMART Goals"
  | "Appraisal Form"
  | "Managerial Skill"
  | "Project"
  | "RCA"
  | "Inter-Department Feedback";

interface ModuleApprovalStatusBarProps {
  module: StatusBarModule;
  phase: "setting" | "measurement";
  submittedOverride?: boolean;
  submittedDateOverride?: string;
  /** Jika diisi (mis. pada workspace delegasi), menampilkan rantai approval milik karyawan tersebut */
  employeeId?: string;
}

function resolveUserByRef(allUsers: ManagedUser[], refValue?: string): ManagedUser | undefined {
  const ref = (refValue ?? "").trim().toLowerCase();
  if (!ref) return undefined;
  const refNum = ref.replace(/^(?:emp-?|e)0*/i, "");
  return allUsers.find(
    (u) =>
      (u.regNo ?? "").trim().toLowerCase() === ref ||
      u.employeeId.trim().toLowerCase() === ref ||
      u.name.trim().toLowerCase() === ref ||
      Boolean(refNum && u.employeeId.trim().toLowerCase().replace(/^(?:emp-?|e)0*/i, "") === refNum),
  );
}

export function ModuleApprovalStatusBar({
  module,
  phase,
  submittedOverride,
  submittedDateOverride,
  employeeId,
}: ModuleApprovalStatusBarProps) {
  const [, setTick] = useState(0);

  useEffect(() => {
    const onSync = () => setTick((t) => t + 1);
    window.addEventListener("pa-auth-updated", onSync);
    window.addEventListener("appraisal-updated", onSync);
    window.addEventListener("pa-db-hydrated", onSync);
    window.addEventListener("feedback-updated", onSync);
    window.addEventListener("storage", onSync);
    return () => {
      window.removeEventListener("pa-auth-updated", onSync);
      window.removeEventListener("appraisal-updated", onSync);
      window.removeEventListener("pa-db-hydrated", onSync);
      window.removeEventListener("feedback-updated", onSync);
      window.removeEventListener("storage", onSync);
    };
  }, []);

  const allUsers = loadManagedUsers();
  const fallbackActive = getActiveUser();
  const activeUser = employeeId
    ? allUsers.find(
        (u) =>
          normalizeEmployeeId(u.employeeId) === normalizeEmployeeId(employeeId) ||
          u.employeeId.toLowerCase() === employeeId.toLowerCase(),
      ) ?? fallbackActive
    : fallbackActive;
  const wfRec = findBestWorkflowRecordForEmployee(loadWorkflowRecords(), activeUser.employeeId, module, phase, "2026");

  const isFourStep = module === "KPI" || module === "SMART Goals" || module === "RCA";
  const fourStepEval =
    isFourStep && wfRec ? evaluateFourStepWorkflowState(wfRec, activeUser, allUsers) : null;
  const fourStepProfile = isFourStep
    ? fourStepEval?.profile ??
      resolvePersonalFourStepProfile(activeUser, module, phase, {
        flowMode: wfRec?.flowMode,
        hasRecord: Boolean(wfRec),
      })
    : null;
  const bypassCheck = isFourStep && shouldBypassCheckerForSubmission(activeUser.employeeId);

  const chkDec = wfRec?.decisions.checker;
  const a1Dec = wfRec?.decisions.approver1;
  const a2Dec = wfRec?.decisions.approver2;
  const valDec = wfRec?.decisions.validator;

  const isRev = Boolean(
    chkDec?.status === "Revision" ||
      a1Dec?.status === "Revision" ||
      a2Dec?.status === "Revision" ||
      valDec?.status === "Revision",
  );

  const isA1Done = Boolean(
    a1Dec &&
      (a1Dec.status === "Approved" ||
        a1Dec.status.startsWith("Assessed") ||
        a1Dec.status === "Validated"),
  );
  const isA2Done = Boolean(
    a2Dec &&
      (a2Dec.status === "Approved" ||
        a2Dec.status.startsWith("Assessed") ||
        a2Dec.status === "Validated" ||
        a2Dec.status === "Closed"),
  );
  const isValDone = isFourStep
    ? Boolean(
        fourStepEval?.isFinalValidated ||
          valDec?.status === "Validated" ||
          a2Dec?.status === "Validated",
      )
    : isA2Done;
  const isValIcfStepDone = isFourStep
    ? Boolean(
        fourStepEval?.validatorStepDone ||
          valDec?.status === "Validated" ||
          valDec?.status === "Validated-ICF" ||
          a2Dec?.status === "Validated",
      )
    : isA2Done;
  // Untuk KPI Measurement, submittedOverride === false berarti bulan aktif masih Draft / belum pernah disubmit.
  const hasEffectiveSubmission =
    submittedOverride !== undefined ? Boolean(submittedOverride) : Boolean(wfRec);
  const isSubmitted = Boolean(hasEffectiveSubmission && !isRev);
  const isChkDone = isFourStep
    ? Boolean(
        (isSubmitted || isRev) &&
          (bypassCheck ||
            isA1Done ||
            isA2Done ||
            isValDone ||
            (chkDec && chkDec.status !== "Revision")),
      )
    : true;
  const isFullApproved = isFourStep ? isValDone : isA2Done;

  const ap1User = resolveUserByRef(allUsers, activeUser.regNoAp1);
  const ap2User = resolveUserByRef(allUsers, activeUser.regNoAp2);
  const hrUnitUser = findHrUnitCheckerUserForCompany(activeUser.company, activeUser.employeeId, allUsers);
  const hrIcfUser = findHrIcfValidatorUser(allUsers);

  const resolveCheckerDisplayName = () => {
    if (chkDec?.status === "Bypassed") {
      return hrUnitUser?.name || `HR Unit (${activeUser.company})`;
    }
    if (chkDec?.approverName) {
      const decUser = resolveUserByRef(allUsers, chkDec.approverName);
      if (
        decUser &&
        canCheckerHandleCompanyUnit(decUser, activeUser.company)
      ) {
        return decUser.name;
      }
      if (!hrUnitUser) return chkDec.approverName;
    }
    return hrUnitUser?.name || `HR Unit (${activeUser.company})`;
  };

  const resolveValidatorDisplayName = () => {
    if (valDec?.approverName) {
      const decUser = resolveUserByRef(allUsers, valDec.approverName);
      if (decUser && decUser.role === "HR ICF") {
        return decUser.name;
      }
      if (!hrIcfUser) return valDec.approverName;
    }
    return hrIcfUser?.name || "HR ICF";
  };

  const subDate = normalizeDateDDMMYYYY(wfRec?.submittedDate || submittedDateOverride);
  const isProjectTwoStep = module === "Project";
  const showBothSmartApprovers = module === "SMART Goals" && phase === "measurement";

  const buildExecutiveFourSteps = () => {
    if (fourStepProfile?.mode === "direct_ap_only") {
      const effectiveA1Done = Boolean(fourStepEval ? fourStepEval.a1Done : isA1Done);
      const effectiveA2Done = Boolean(fourStepEval ? fourStepEval.a2Done : isA2Done);
      const list = [
        {
          title: "1. Submitted",
          actor: activeUser.name || "—",
          badge: isSubmitted || isRev ? "Submitted" : "Unsubmitted",
          date: isSubmitted || isRev ? subDate : "—",
          stepDone: isSubmitted,
          stepRevision: false,
        },
        {
          title: `2. ${fourStepProfile.sameAp1Ap2 && !showBothSmartApprovers ? "Approver 1 / 2" : "Approver 1"}`,
          actor: a1Dec?.approverName || ap1User?.name || activeUser.regNoAp1 || "Belum ada Approver",
          badge:
            a1Dec?.status === "Revision"
              ? "Revision"
              : effectiveA1Done
              ? "Approved"
              : isSubmitted
              ? "Pending"
              : "Waiting",
          date: effectiveA1Done ? normalizeDateDDMMYYYY(a1Dec?.date) : "—",
          stepDone: effectiveA1Done,
          stepRevision: a1Dec?.status === "Revision",
        },
      ];
      if (showBothSmartApprovers || (fourStepProfile.hasAp2 && !fourStepProfile.sameAp1Ap2)) {
        list.push({
          title: "3. Approver 2",
          actor: a2Dec?.approverName || ap2User?.name || activeUser.regNoAp2 || "Belum ada Approver",
          badge:
            a2Dec?.status === "Revision"
              ? "Revision"
              : effectiveA2Done
              ? "Approved"
              : effectiveA1Done && isSubmitted
              ? "Pending"
              : "Waiting",
          date: effectiveA2Done ? normalizeDateDDMMYYYY(a2Dec?.date) : "—",
          stepDone: effectiveA2Done,
          stepRevision: a2Dec?.status === "Revision",
        });
      }
      return list;
    }
    if (fourStepProfile?.mode === "director_icf_only") {
      return [
        {
          title: "1. Submitted",
          actor: activeUser.name || "—",
          badge: isSubmitted || isRev ? "Submitted" : "Unsubmitted",
          date: isSubmitted || isRev ? subDate : "—",
          stepDone: isSubmitted,
          stepRevision: false,
        },
        {
          title: "2. HR ICF Validate",
          actor: resolveValidatorDisplayName(),
          badge:
            valDec?.status === "Revision"
              ? "Revision"
              : isValDone
              ? "Validated"
              : isSubmitted
              ? "Pending"
              : "Waiting",
          date: isValDone ? normalizeDateDDMMYYYY(valDec?.date || subDate) : "—",
          stepDone: isValDone,
          stepRevision: valDec?.status === "Revision",
        },
      ];
    }
    if (fourStepProfile?.mode === "gm_vgm_icf_first") {
      const list = [
        {
          title: "1. Submitted",
          actor: activeUser.name || "—",
          badge: isSubmitted || isRev ? "Submitted" : "Unsubmitted",
          date: isSubmitted || isRev ? subDate : "—",
          stepDone: isSubmitted,
          stepRevision: false,
        },
        {
          title: "2. HR ICF Validate",
          actor: resolveValidatorDisplayName(),
          badge:
            valDec?.status === "Revision"
              ? "Revision"
              : isValIcfStepDone
              ? "Validated"
              : isSubmitted
              ? "Pending"
              : "Waiting",
          date: isValIcfStepDone ? normalizeDateDDMMYYYY(valDec?.date || subDate) : "—",
          stepDone: isValIcfStepDone,
          stepRevision: valDec?.status === "Revision",
        },
      ];
      let nextIdx = 3;
      const effectiveA1Done = Boolean(fourStepEval ? fourStepEval.a1Done : isA1Done);
      const effectiveA2Done = Boolean(fourStepEval ? fourStepEval.a2Done : isA2Done);
      if (fourStepProfile.hasAp1) {
        list.push({
          title: `${nextIdx}. ${fourStepProfile.sameAp1Ap2 && !showBothSmartApprovers ? "Approver 1 / 2" : "Approver 1"}`,
          actor: a1Dec?.approverName || ap1User?.name || activeUser.regNoAp1 || "Belum ada Approver",
          badge:
            a1Dec?.status === "Revision"
              ? "Revision"
              : effectiveA1Done
              ? "Approved"
              : isValIcfStepDone && isSubmitted
              ? "Pending"
              : "Waiting",
          date: effectiveA1Done ? normalizeDateDDMMYYYY(a1Dec?.date) : "—",
          stepDone: effectiveA1Done,
          stepRevision: a1Dec?.status === "Revision",
        });
        nextIdx++;
      }
      if ((showBothSmartApprovers && fourStepProfile.hasAp1) || (fourStepProfile.hasAp2 && !fourStepProfile.sameAp1Ap2)) {
        const prevDoneForAp2 = fourStepProfile.hasAp1 ? effectiveA1Done : isValIcfStepDone;
        list.push({
          title: `${nextIdx}. Approver 2`,
          actor: a2Dec?.approverName || ap2User?.name || activeUser.regNoAp2 || "Belum ada Approver",
          badge:
            a2Dec?.status === "Revision"
              ? "Revision"
              : effectiveA2Done
              ? "Approved"
              : prevDoneForAp2 && isSubmitted
              ? "Pending"
              : "Waiting",
          date: effectiveA2Done ? normalizeDateDDMMYYYY(a2Dec?.date) : "—",
          stepDone: effectiveA2Done,
          stepRevision: a2Dec?.status === "Revision",
        });
      }
      return list;
    }
    return null;
  };

  const executiveSteps = isFourStep ? buildExecutiveFourSteps() : null;
  const steps = executiveSteps
    ? executiveSteps
    : isFourStep
    ? [
        {
          title: "1. Submitted",
          actor: activeUser.name || "—",
          badge: isSubmitted || isRev ? "Submitted" : "Unsubmitted",
          date: isSubmitted || isRev ? subDate : "—",
          stepDone: isSubmitted,
          stepRevision: false,
        },
        {
          title: "2. HR Unit Check",
          actor: resolveCheckerDisplayName(),
          badge:
            chkDec?.status === "Revision"
              ? "Revision"
              : isChkDone
              ? chkDec?.status === "Bypassed"
                ? "Bypassed"
                : "Checked"
              : isSubmitted
              ? "Pending"
              : "Waiting",
          date: isChkDone ? normalizeDateDDMMYYYY(chkDec?.date || subDate) : "—",
          stepDone: isChkDone,
          stepRevision: chkDec?.status === "Revision",
        },
        {
          title: "3. Approver 1",
          actor: a1Dec?.approverName || ap1User?.name || activeUser.regNoAp1 || "Belum ada Approver",
          badge:
            a1Dec?.status === "Revision"
              ? "Revision"
              : isA1Done
              ? "Approved"
              : isChkDone && isSubmitted
              ? "Pending"
              : "Waiting",
          date: isA1Done ? normalizeDateDDMMYYYY(a1Dec?.date) : "—",
          stepDone: isA1Done,
          stepRevision: a1Dec?.status === "Revision",
        },
        {
          title: "4. Approver 2",
          actor: a2Dec?.approverName || ap2User?.name || activeUser.regNoAp2 || "Belum ada Approver",
          badge:
            a2Dec?.status === "Revision"
              ? "Revision"
              : isA2Done
              ? "Approved"
              : isA1Done && isSubmitted
              ? "Pending"
              : "Waiting",
          date: isA2Done ? normalizeDateDDMMYYYY(a2Dec?.date) : "—",
          stepDone: isA2Done,
          stepRevision: a2Dec?.status === "Revision",
        },
        {
          title: "5. HR ICF Validate",
          actor: resolveValidatorDisplayName(),
          badge:
            valDec?.status === "Revision"
              ? "Revision"
              : isValDone
              ? "Validated"
              : isA2Done && isSubmitted
              ? "Pending"
              : "Waiting",
          date: isValDone ? normalizeDateDDMMYYYY(valDec?.date || a2Dec?.date) : "—",
          stepDone: isValDone,
          stepRevision: valDec?.status === "Revision",
        },
      ]
    : isProjectTwoStep
    ? [
        {
          title: "1. Submitted",
          actor: activeUser.name || "—",
          badge: isSubmitted || isRev ? "Submitted" : "Unsubmitted",
          date: isSubmitted || isRev ? subDate : "—",
          stepDone: isSubmitted,
          stepRevision: false,
        },
        {
          title: "2. Approver 1",
          actor: a1Dec?.approverName || ap1User?.name || activeUser.regNoAp1 || "Belum ada Approver",
          badge:
            a1Dec?.status === "Revision"
              ? "Revision"
              : isA1Done
              ? "Approved"
              : isSubmitted
              ? "Pending"
              : "Waiting",
          date: isA1Done ? normalizeDateDDMMYYYY(a1Dec?.date) : "—",
          stepDone: isA1Done,
          stepRevision: a1Dec?.status === "Revision",
        },
        {
          title: "3. Approver 2",
          actor: a2Dec?.approverName || ap2User?.name || activeUser.regNoAp2 || "Belum ada Approver",
          badge:
            a2Dec?.status === "Revision"
              ? "Revision"
              : isA2Done
              ? "Approved"
              : isA1Done && isSubmitted
              ? "Pending"
              : "Waiting",
          date: isA2Done ? normalizeDateDDMMYYYY(a2Dec?.date) : "—",
          stepDone: isA2Done,
          stepRevision: a2Dec?.status === "Revision",
        },
      ]
    : [
        {
          title: "1. Submitted",
          actor: activeUser.name || "—",
          badge: isSubmitted || isRev ? "Submitted" : "Unsubmitted",
          date: isSubmitted || isRev ? subDate : "—",
          stepDone: isSubmitted,
          stepRevision: false,
        },
        {
          title: "2. Approver 1",
          actor: a1Dec?.approverName || ap1User?.name || activeUser.regNoAp1 || "Belum ada Approver",
          badge:
            a1Dec?.status === "Revision"
              ? "Revision"
              : isA1Done
              ? "Approved"
              : isSubmitted
              ? "Pending"
              : "Waiting",
          date: isA1Done ? normalizeDateDDMMYYYY(a1Dec?.date) : "—",
          stepDone: isA1Done,
          stepRevision: a1Dec?.status === "Revision",
        },
        {
          title: "3. Approver 2",
          actor: a2Dec?.approverName || ap2User?.name || activeUser.regNoAp2 || "Belum ada Approver",
          badge:
            a2Dec?.status === "Revision"
              ? "Revision"
              : isA2Done
              ? "Approved"
              : isA1Done && isSubmitted
              ? "Pending"
              : "Waiting",
          date: isA2Done ? normalizeDateDDMMYYYY(a2Dec?.date) : "—",
          stepDone: isA2Done,
          stepRevision: a2Dec?.status === "Revision",
        },
      ];

  // Warna kartu per tahap:
  // - Hijau soft: tahap sebelumnya/terkini yang sudah selesai (completed)
  // - Kuning soft: tahap berikutnya yang masih pending / menunggu
  // - Oranye soft: tahap yang meminta revisi
  // - Abu-abu soft: modul belum disubmit
  const getCardToneClass = (stepDone: boolean, stepRevision: boolean) => {
    if (stepRevision) return "border-orange-200 bg-orange-50/60";
    if (!isSubmitted && !isRev) return "border-gray-200 bg-gray-50/80";
    if (stepDone || isFullApproved) return "border-emerald-200 bg-emerald-50/60";
    return "border-amber-200 bg-amber-50/60";
  };

  const getBadgeClass = (stepDone: boolean, stepRevision: boolean) => {
    if (stepRevision) return "bg-orange-100 text-orange-800";
    if (!isSubmitted && !isRev) return "bg-gray-200/80 text-gray-600";
    if (stepDone || isFullApproved) return "bg-emerald-100 text-emerald-800";
    return "bg-amber-100 text-amber-800";
  };

  const revHistory = wfRec?.revisionHistory ?? [];
  const activeRevisionRole =
    chkDec?.status === "Revision"
      ? "HR Unit Checker"
      : a1Dec?.status === "Revision"
      ? "Approver 1"
      : a2Dec?.status === "Revision"
      ? "Approver 2"
      : valDec?.status === "Revision"
      ? "HR ICF Validator"
      : revHistory[revHistory.length - 1]?.role || "Approver";

  const activeRevDec =
    chkDec?.status === "Revision"
      ? { role: "HR Unit Checker", approverName: resolveCheckerDisplayName(), note: chkDec.note || "", date: chkDec.date }
      : a1Dec?.status === "Revision"
      ? { role: "Approver 1", approverName: a1Dec.approverName || ap1User?.name || "Approver 1", note: a1Dec.note || "", date: a1Dec.date }
      : a2Dec?.status === "Revision"
      ? { role: "Approver 2", approverName: a2Dec.approverName || ap2User?.name || "Approver 2", note: a2Dec.note || "", date: a2Dec.date }
      : valDec?.status === "Revision"
      ? { role: "HR ICF Validator", approverName: resolveValidatorDisplayName(), note: valDec.note || "", date: valDec.date }
      : null;

  const displayedRevisions =
    revHistory.length > 0
      ? revHistory
      : activeRevDec
      ? [activeRevDec]
      : [];

  return (
    <div className="space-y-2">
      <div
        className={`grid gap-2 ${
          steps.length === 2
            ? "grid-cols-1 sm:grid-cols-2"
            : steps.length === 3
            ? "grid-cols-1 sm:grid-cols-3"
            : steps.length === 4
            ? "grid-cols-1 sm:grid-cols-4"
            : isFourStep
            ? "grid-cols-1 sm:grid-cols-5"
            : isProjectTwoStep
            ? "grid-cols-1 sm:grid-cols-2"
            : "grid-cols-1 sm:grid-cols-3"
        }`}
      >
        {steps.map((st) => (
          <div
            key={st.title}
            className={`rounded-lg border px-3 py-1.5 flex flex-col justify-between gap-1 transition-colors ${getCardToneClass(st.stepDone, st.stepRevision)}`}
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] font-bold text-[#1A284F] leading-tight">
                {st.title}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold leading-none shrink-0 ${getBadgeClass(
                  st.stepDone,
                  st.stepRevision,
                )}`}
              >
                {st.badge}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-[10px] text-gray-500 leading-tight">
              <span className="truncate font-medium uppercase" title={st.actor}>
                {st.actor}
              </span>
              <span className="shrink-0">{st.date}</span>
            </div>
          </div>
        ))}
      </div>

      {isRev && displayedRevisions.length > 0 && (
        <div className="rounded-lg border border-orange-200 bg-orange-50/70 px-3 py-2 space-y-1">
          <p className="text-[11px] font-bold text-orange-800">
            Catatan / Riwayat Revisi {activeRevisionRole}
          </p>
          {displayedRevisions.map((rev, idx) => (
            <div
              key={idx}
              className="bg-white border border-orange-100 rounded px-2.5 py-1 text-[11px] flex items-start justify-between gap-2"
            >
              <div>
                <span className="font-semibold text-gray-800">
                  {rev.role} ({rev.approverName}):{" "}
                </span>
                <span className="whitespace-pre-wrap break-words text-gray-700"><RevisionNoteText value={rev.note || "Perlu perbaikan sesuai arahan approver."} /></span>
              </div>
              <span className="text-[10px] text-gray-400 shrink-0">{normalizeDateDDMMYYYY(rev.date)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
