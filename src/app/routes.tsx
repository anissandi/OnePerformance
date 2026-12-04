import { useEffect, useState } from "react"
import { Navigate, createBrowserRouter, useLocation, useRouteError } from "react-router"
import { LoginPage } from "./pages/LoginPage"
import { AppLayout } from "./components/Layout"
import { AnalyticsDashboard } from "./pages/hr/AnalyticsDashboard"
import { HRApprovals } from "./pages/hr/Approvals"
import { HRModuleActivation } from "./pages/hr/ModuleActivation"
import { HRManagementOverride } from "./pages/hr/ManagementOverride"
import { AppraisalForm } from "./pages/employee/AppraisalForm"
import { SMARTGoalsPage } from "./pages/employee/SMARTGoals"
import { KPIPage } from "./pages/employee/KPIPage"
import { RCAPage } from "./pages/employee/RCAPage"
import { SupervisorDashboard } from "./pages/supervisor/Dashboard"
import { ProjectOutsidePage } from "./pages/employee/ProjectOutsidePage"
import { ProjectOutsideCombinedPage } from "./pages/shared/ProjectOutsideCombinedPage"
import { DocumentsPage } from "./pages/shared/DocumentsPage"
import { ViewProfile } from "./pages/shared/ViewProfile"
import { ApprovalsDelegationPage, HRApprovalManagement } from "./pages/hr/ApprovalManagement"
import { HRSettingKPIPage } from "./pages/hr/setting/KPISetting"
import { OpenLockPage } from "./pages/hr/setting/OpenLock"
import { ScoresCalibration } from "./pages/hr/ScoresCalibration"
import { CalibrationSetting } from "./pages/hr/CalibrationSetting"
import { CalibrationAdjustment } from "./pages/hr/CalibrationAdjustment"
import { HRMonitoringKPI } from "./pages/hr/monitoring/KPIMonitoring"
import { HRMonitoringSmartGoals } from "./pages/hr/monitoring/SmartGoalsMonitoring"
import { HRMonitoringAppraisalForm } from "./pages/hr/monitoring/AppraisalFormMonitoring"
import { HRMonitoringProject } from "./pages/hr/monitoring/ProjectMonitoring"
import { HRMonitoringManagerialSkill } from "./pages/hr/monitoring/ManagerialSkillMonitoring"
import { HRMonitoringManagementInterview } from "./pages/hr/monitoring/ManagementInterviewMonitoring"
import { SupervisorManagerialSkillCheckIn } from "./pages/supervisor/ManagerialSkillCheckIn"
import { SupervisorManagementInterviewCheckIn } from "./pages/supervisor/ManagementInterviewCheckIn"
import { SupervisorMonitoringKPI } from "./pages/supervisor/monitoring/KPIMonitoring"
import { SupervisorMonitoringSmartGoals } from "./pages/supervisor/monitoring/SmartGoalsMonitoring"
import { SupervisorMonitoringAppraisalForm } from "./pages/supervisor/monitoring/AppraisalFormMonitoring"
import { SupervisorMonitoringProject } from "./pages/supervisor/monitoring/ProjectMonitoring"
import { SupervisorMonitoringManagerialSkill } from "./pages/supervisor/monitoring/ManagerialSkillMonitoring"
import { SupervisorMonitoringManagementInterview } from "./pages/supervisor/monitoring/ManagementInterviewMonitoring"
import { SupervisorMonitoringInterDeptFeedback } from "./pages/supervisor/monitoring/InterDepartmentFeedbackMonitoring"
import { LoginManagementPage, UserManagementPage } from "./pages/hr/settings/UserManagement"
import { AccessManagementPage } from "./pages/hr/settings/AccessManagement"
import { MenuManagementPage } from "./pages/hr/settings/MenuManagement"
import { NotificationManagementPage } from "./pages/hr/settings/NotificationManagement"
import { AuditTrailPage } from "./pages/hr/settings/AuditTrail"
import { DataSyncPage } from "./pages/hr/settings/DataSync"
import { ArchivePage } from "./pages/hr/settings/ArchivePage"
import { FeedbackFormPage, FeedbackFollowUpPage } from "./pages/shared/FeedbackPage"
import { CalibrationSettingApproval } from "./pages/bod/CalibrationSettingApproval"
import { MasterAppraisalForm } from "./pages/hr/settings/MasterAppraisalForm"
import { MasterManagerialSkill } from "./pages/hr/settings/MasterManagerialSkill"
import { MasterKPIPage } from "./pages/hr/settings/MasterKPI"
import { MasterCompanyPage } from "./pages/hr/settings/MasterCompany"
import { SupervisorSettingKPIPage } from "./pages/supervisor/setting/KPISetting"
import { SmartGoalsCheckInPage } from "./pages/supervisor/SmartGoalsCheckIn"
import { SmartGoalsApproverReview } from "./pages/supervisor/SmartGoalsApproverReview"
import { SupervisorApprovals } from "./pages/supervisor/Approvals"
import { SupervisorMyPerformanceAppraisal } from "./pages/supervisor/MyPerformanceAppraisal"
import { PerformanceAppraisalSummary } from "./pages/shared/PerformanceAppraisalSummary"
import { StaffDashboard } from "./pages/staff/StaffDashboard"
import { StaffMyPA } from "./pages/staff/StaffMyPA"
import { StaffSettingPage } from "./pages/staff/StaffSettingPage"
import { StaffMeasurementPage } from "./pages/staff/StaffMeasurementPage"
import { StaffViewProfile } from "./pages/staff/StaffViewProfile"
import { EmployeeSettingKPIPage } from "./pages/staff/EmployeeSettingKPIPage"
import { InterDepartmentFeedback } from "./pages/supervisor/InterDepartmentFeedback"
import { FeedbackApprovalsPage } from "./pages/shared/FeedbackApprovalsPage"
import { BODCalibrationApproval } from "./pages/bod/CalibrationApproval"
import { SupervisorCalibration } from "./pages/supervisor/Calibration"
import { YearEndVerification } from "./pages/hr/YearEndVerification"
import { CycleManagement } from "./pages/hr/CycleManagement"
import {
  HRCycleHistory,
  SupervisorCycleHistory,
} from "./pages/shared/CycleHistory"
import {
  getActiveUser,
  getEffectiveLockedUnitsForUser,
  getGroupCompaniesForUnit,
  getRoleAllowedCompanyUnits,
  isDirectorRoleOrGrouping,
  peekSessionValidity,
} from "./store/authStore"
import { resolveDefaultLandingPathForUser } from "./utils/defaultLandingRoute"

function HRAppraisalSummary() {
  return <PerformanceAppraisalSummary role="hr" />
}
function getBodOrDirectorUnits(): string[] | undefined {
  const activeUser = getActiveUser()
  return getEffectiveLockedUnitsForUser(activeUser)
}
function BODAppraisalSummary() {
  return <PerformanceAppraisalSummary role="hr" lockedUnits={getBodOrDirectorUnits()} />
}
function BODAnalyticsDashboard() {
  return <AnalyticsDashboard lockedUnits={getBodOrDirectorUnits()} />
}
function BODHRApprovals() {
  return <HRApprovals lockedUnits={getBodOrDirectorUnits()} />
}
function BODMonitoringKPI() {
  return <HRMonitoringKPI lockedUnits={getBodOrDirectorUnits()} />
}
function BODMonitoringSmartGoals() {
  return <HRMonitoringSmartGoals lockedUnits={getBodOrDirectorUnits()} />
}
function BODMonitoringAppraisalForm() {
  return <HRMonitoringAppraisalForm lockedUnits={getBodOrDirectorUnits()} />
}
function BODMonitoringProject() {
  return <HRMonitoringProject lockedUnits={getBodOrDirectorUnits()} />
}
function BODMonitoringManagerialSkill() {
  return <HRMonitoringManagerialSkill lockedUnits={getBodOrDirectorUnits()} />
}
function BODMonitoringManagementInterview() {
  return <HRMonitoringManagementInterview lockedUnits={getBodOrDirectorUnits()} />
}
function BODCalibrationAdjustment() {
  return <CalibrationAdjustment lockedUnits={getBodOrDirectorUnits()} />
}
function SupervisorAppraisalSummary() {
  return <PerformanceAppraisalSummary role="supervisor" />
}
function SupervisorMonitoringManagementInterviewNoAssess() {
  return <SupervisorMonitoringManagementInterview hideAssess={true} />
}
import { Placeholder } from "./components/Placeholder"
import { EvidencePage } from "./pages/hr/evidence/EvidencePage"

function HREvidenceKPI() {
  return <EvidencePage type="KPI Tracking" />
}
function HREvidenceRCA() {
  return <EvidencePage type="RCA" />
}
function HREvidenceSmart() {
  return <EvidencePage type="SMART Goals" />
}
function HREvidenceInterview() {
  return <EvidencePage type="Management Interview" />
}

function HelpFeedbackMalformedRedirect() {
  const loc = useLocation()
  const portalMatch = loc.pathname.match(/^\/(hr|bod|supervisor|employee)(?=\/|$)/)
  const prefix = portalMatch ? `/${portalMatch[1]}` : ""
  const targetSub = /\/follow-up\/?$/i.test(loc.pathname) ? "follow-up" : "form"
  return <Navigate to={`${prefix}/help-feedback/${targetSub}${loc.search}`} replace />
}

function RouteErrorFallback() {
  const error = useRouteError() as Error | undefined
  const msg = error?.message || "Unexpected runtime error"
  const isHookHmrError =
    msg.includes("Rendered more hooks") ||
    msg.includes("Rendered fewer hooks") ||
    msg.includes("change in the order of Hooks")

  useEffect(() => {
    if (isHookHmrError) {
      const key = "pa_hmr_hook_reload_ts"
      const last = Number(sessionStorage.getItem(key) || "0")
      if (Date.now() - last > 3000) {
        sessionStorage.setItem(key, String(Date.now()))
        window.location.reload()
      }
    }
  }, [isHookHmrError])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-8 max-w-md w-full text-center space-y-4">
        <h2 className="text-lg font-bold text-[#1A284F]">Memuat Ulang Halaman</h2>
        <p className="text-xs text-gray-500 leading-relaxed">{msg}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-5 py-2.5 rounded-xl bg-[#1A284F] text-white text-xs font-semibold hover:bg-[#131d3b] transition-colors"
        >
          Muat Ulang Sekarang
        </button>
      </div>
    </div>
  )
}

function RootEntryPage() {
  const [, setTick] = useState(0)
  useEffect(() => {
    const onSync = () => setTick((t) => t + 1)
    window.addEventListener("pa-db-hydrated", onSync)
    window.addEventListener("pa-auth-updated", onSync)
    return () => {
      window.removeEventListener("pa-db-hydrated", onSync)
      window.removeEventListener("pa-auth-updated", onSync)
    }
  }, [])

  const { valid } = peekSessionValidity()
  if (valid) {
    const user = getActiveUser()
    const dest = resolveDefaultLandingPathForUser(user)
    return <Navigate to={dest} replace />
  }
  return <LoginPage />
}

export const router = createBrowserRouter([
  {
    path: "/login",
    Component: LoginPage,
    ErrorBoundary: RouteErrorFallback,
  },
  {
    path: "/",
    Component: RootEntryPage,
    ErrorBoundary: RouteErrorFallback,
  },
  {
    path: "/hr",
    Component: AppLayout,
    ErrorBoundary: RouteErrorFallback,
    children: [
      { index: true, Component: AnalyticsDashboard },
      { path: "analytics", Component: AnalyticsDashboard },
      { path: "analytics/:tab", Component: AnalyticsDashboard },
      { path: "executive-summary", Component: AnalyticsDashboard },
      { path: "dashboard", Component: SupervisorDashboard },
      { path: "dashboard/my", Component: SupervisorDashboard },
      { path: "dashboard/:tab", Component: SupervisorDashboard },
      { path: "appraisal", Component: SupervisorMyPerformanceAppraisal },
      { path: "appraisal/:tab", Component: SupervisorMyPerformanceAppraisal },
      { path: "setting", Component: StaffSettingPage },
      { path: "setting/kpi", Component: SupervisorSettingKPIPage },
      { path: "setting/kpi/:tab", Component: SupervisorSettingKPIPage },
      { path: "setting/smart-goals", Component: SMARTGoalsPage },
      { path: "setting/project", Component: ProjectOutsidePage },
      { path: "measurement", Component: StaffMeasurementPage },
      { path: "measurement/kpi-tracking", Component: KPIPage },
      { path: "measurement/smart-goals", Component: SmartGoalsCheckInPage },
      {
        path: "measurement/smart-goals-review",
        Component: SmartGoalsApproverReview,
      },
      { path: "measurement/appraisal-form", Component: AppraisalForm },
      { path: "measurement/rca", Component: RCAPage },
      {
        path: "measurement/project",
        Component: ProjectOutsideCombinedPage,
      },
      {
        path: "measurement/project-outside",
        Component: ProjectOutsideCombinedPage,
      },
      {
        path: "measurement/managerial-skill",
        Component: SupervisorManagerialSkillCheckIn,
      },
      {
        path: "measurement/inter-department-feedback",
        Component: InterDepartmentFeedback,
      },
      {
        path: "measurement/inter-department-feedback/:tab",
        Component: InterDepartmentFeedback,
      },
      { path: "approvals", Component: HRApprovals },
      { path: "approvals/delegation", Component: ApprovalsDelegationPage },
      { path: "approvals/measurement", Component: HRApprovals },
      { path: "approvals/measurement/:tab", Component: HRApprovals },
      { path: "approvals/setting", Component: HRApprovals },
      { path: "approvals/setting/:tab", Component: HRApprovals },
      {
        path: "approvals/management-interview",
        Component: SupervisorMonitoringManagementInterview,
      },
      { path: "approvals/calibration", Component: BODCalibrationApproval },
      { path: "approvals/calibration/adjustment", Component: BODCalibrationApproval },
      { path: "approvals/calibration/setting", Component: CalibrationSettingApproval },
      { path: "modules", Component: HRModuleActivation },
      { path: "override", Component: HRManagementOverride },
      { path: "override/:tab", Component: HRManagementOverride },
      { path: "monitoring/kpi", Component: HRMonitoringKPI },
      { path: "monitoring/smart-goals", Component: HRMonitoringSmartGoals },
      {
        path: "monitoring/appraisal-form",
        Component: HRMonitoringAppraisalForm,
      },
      { path: "monitoring/project", Component: HRMonitoringProject },
      {
        path: "monitoring/managerial-skill",
        Component: HRMonitoringManagerialSkill,
      },
      {
        path: "monitoring/management-interview",
        Component: HRMonitoringManagementInterview,
      },
      {
        path: "monitoring/inter-department-feedback",
        Component: SupervisorMonitoringInterDeptFeedback,
      },
      { path: "summary", Component: HRAppraisalSummary },
      { path: "documents", Component: DocumentsPage },
      { path: "help-feedback", Component: FeedbackFormPage },
      { path: "help-feedback/form", Component: FeedbackFormPage },
      { path: "help-feedback/follow-up", Component: FeedbackFollowUpPage },
      { path: "help-feedback/*", Component: HelpFeedbackMalformedRedirect },
      { path: "feedback", Component: FeedbackFormPage },
      { path: "feedback/form", Component: FeedbackFormPage },
      { path: "feedback/follow-up", Component: FeedbackFollowUpPage },
      { path: "documents/:tab", Component: DocumentsPage },
      { path: "profile", Component: ViewProfile },
      { path: "profile/:tab", Component: ViewProfile },
      { path: "evidence/kpi-tracking", Component: HREvidenceKPI },
      { path: "evidence/rca", Component: HREvidenceRCA },
      { path: "evidence/smart-goals", Component: HREvidenceSmart },
      { path: "evidence/management-interview", Component: HREvidenceInterview },
      { path: "settings/kpi", Component: HRSettingKPIPage },
      { path: "settings/kpi/:tab", Component: HRSettingKPIPage },
      { path: "approvals/settings/kpi", Component: HRSettingKPIPage },
      { path: "approvals/settings/kpi/:tab", Component: HRSettingKPIPage },
      { path: "settings/open-lock", Component: OpenLockPage },
      { path: "settings/open-lock/:tab", Component: OpenLockPage },
      { path: "settings/scores-calibration", Component: ScoresCalibration },
      { path: "calibration/setting", Component: CalibrationSetting },
      { path: "calibration/setting/:mainTab", Component: CalibrationSetting },
      { path: "calibration/setting/:mainTab/:entitySlug", Component: CalibrationSetting },
      { path: "calibration/adjustment", Component: CalibrationAdjustment },
      { path: "calibration/adjustment/:tab", Component: CalibrationAdjustment },
      {
        path: "calibration/team-performance",
        Component: SupervisorCalibration,
      },
      {
        path: "calibration/management-interview",
        Component: SupervisorManagementInterviewCheckIn,
      },
      {
        path: "management-interview/assessment",
        Component: SupervisorMonitoringManagementInterview,
      },
      { path: "calibration/verification", Component: YearEndVerification },
      { path: "settings/cycle", Component: CycleManagement },
      { path: "history", Component: HRCycleHistory },
      { path: "settings/approval-management", Component: HRApprovalManagement },
      { path: "settings/approval-management/:tab", Component: HRApprovalManagement },
      { path: "settings/user-management", Component: UserManagementPage },
      { path: "settings/user-management/login", Component: LoginManagementPage },
      { path: "settings/user-management/:tab", Component: UserManagementPage },
      { path: "settings/access-management", Component: AccessManagementPage },
      { path: "settings/menu-management", Component: MenuManagementPage },
      { path: "settings/login-management", Component: LoginManagementPage },
      { path: "settings/notification-management", Component: NotificationManagementPage },
      { path: "settings/notification-management/:tab", Component: NotificationManagementPage },
      { path: "settings/notifications", Component: NotificationManagementPage },
      { path: "settings/notifications/:tab", Component: NotificationManagementPage },
      { path: "settings/audit-trail", Component: AuditTrailPage },
      { path: "settings/data-sync", Component: DataSyncPage },
      { path: "settings/archive", Component: ArchivePage },
      {
        path: "settings/master/appraisal-form",
        Component: MasterAppraisalForm,
      },
      {
        path: "settings/master/managerial-skill",
        Component: MasterManagerialSkill,
      },
      { path: "settings/master/company", Component: MasterCompanyPage },
      { path: "settings/master/kpi", Component: MasterKPIPage },
      { path: "settings/master/kpi/:tab", Component: MasterKPIPage },
      { path: "settings/master/kpi/:tab/:subtab", Component: MasterKPIPage },
      { path: "*", Component: Placeholder },
    ],
  },
  {
    path: "/supervisor",
    Component: AppLayout,
    ErrorBoundary: RouteErrorFallback,
    children: [
      { index: true, Component: SupervisorDashboard },
      { path: "dashboard", Component: SupervisorDashboard },
      { path: "dashboard/my", Component: SupervisorDashboard },
      { path: "dashboard/:tab", Component: SupervisorDashboard },
      { path: "analytics", Component: AnalyticsDashboard },
      { path: "analytics/:tab", Component: AnalyticsDashboard },
      { path: "executive-summary", Component: AnalyticsDashboard },
      { path: "monitoring/kpi", Component: SupervisorMonitoringKPI },
      {
        path: "monitoring/smart-goals",
        Component: SupervisorMonitoringSmartGoals,
      },
      {
        path: "monitoring/appraisal-form",
        Component: SupervisorMonitoringAppraisalForm,
      },
      { path: "monitoring/project", Component: SupervisorMonitoringProject },
      {
        path: "monitoring/managerial-skill",
        Component: SupervisorMonitoringManagerialSkill,
      },
      {
        path: "monitoring/management-interview",
        Component: SupervisorMonitoringManagementInterviewNoAssess,
      },
      {
        path: "monitoring/inter-department-feedback",
        Component: SupervisorMonitoringInterDeptFeedback,
      },
      { path: "measurement/kpi-tracking", Component: KPIPage },
      { path: "measurement/smart-goals", Component: SmartGoalsCheckInPage },
      {
        path: "measurement/smart-goals-review",
        Component: SmartGoalsApproverReview,
      },
      { path: "measurement/appraisal-form", Component: AppraisalForm },
      { path: "measurement/rca", Component: RCAPage },
      {
        path: "measurement/project",
        Component: ProjectOutsideCombinedPage,
      },
      {
        path: "measurement/project-outside",
        Component: ProjectOutsideCombinedPage,
      },
      {
        path: "measurement/managerial-skill",
        Component: SupervisorManagerialSkillCheckIn,
      },
      {
        path: "calibration/management-interview",
        Component: SupervisorManagementInterviewCheckIn,
      },
      {
        path: "measurement/inter-department-feedback",
        Component: InterDepartmentFeedback,
      },
      { path: "measurement/inter-department-feedback/:tab", Component: InterDepartmentFeedback },
      {
        path: "calibration/team-performance",
        Component: SupervisorCalibration,
      },
      { path: "calibration/setting", Component: CalibrationSetting },
      { path: "calibration/setting/:mainTab", Component: CalibrationSetting },
      { path: "calibration/setting/:mainTab/:entitySlug", Component: CalibrationSetting },
      { path: "calibration/verification", Component: YearEndVerification },
      { path: "calibration/adjustment", Component: CalibrationAdjustment },
      { path: "calibration/adjustment/:tab", Component: CalibrationAdjustment },
      { path: "history", Component: SupervisorCycleHistory },
      { path: "setting", Component: StaffSettingPage },
      { path: "setting/kpi", Component: SupervisorSettingKPIPage },
      { path: "setting/kpi/:tab", Component: SupervisorSettingKPIPage },
      { path: "setting/smart-goals", Component: SMARTGoalsPage },
      { path: "setting/project", Component: ProjectOutsidePage },
      { path: "approvals", Component: SupervisorApprovals },
      { path: "approvals/delegation", Component: ApprovalsDelegationPage },
      { path: "appraisals", Component: SupervisorApprovals },
      { path: "approvals/measurement", Component: SupervisorApprovals },
      { path: "approvals/measurement/:tab", Component: SupervisorApprovals },
      { path: "approvals/setting", Component: SupervisorApprovals },
      { path: "approvals/setting/:tab", Component: SupervisorApprovals },
      {
        path: "approvals/management-interview",
        Component: SupervisorMonitoringManagementInterview,
      },
      { path: "approvals/calibration", Component: BODCalibrationApproval },
      { path: "approvals/calibration/adjustment", Component: BODCalibrationApproval },
      { path: "approvals/calibration/setting", Component: CalibrationSettingApproval },
      { path: "appraisals/setting", Component: SupervisorApprovals },
      { path: "appraisals/setting/:tab", Component: SupervisorApprovals },
      {
        path: "appraisals/management-interview",
        Component: SupervisorMonitoringManagementInterview,
      },
      { path: "summary", Component: SupervisorAppraisalSummary },
      { path: "appraisal", Component: SupervisorMyPerformanceAppraisal },
      { path: "appraisal/:tab", Component: SupervisorMyPerformanceAppraisal },
      { path: "documents", Component: DocumentsPage },
      { path: "help-feedback", Component: FeedbackFormPage },
      { path: "help-feedback/form", Component: FeedbackFormPage },
      { path: "help-feedback/follow-up", Component: FeedbackFollowUpPage },
      { path: "help-feedback/*", Component: HelpFeedbackMalformedRedirect },
      { path: "feedback", Component: FeedbackFormPage },
      { path: "feedback/form", Component: FeedbackFormPage },
      { path: "feedback/follow-up", Component: FeedbackFollowUpPage },
      { path: "documents/:tab", Component: DocumentsPage },
      { path: "profile", Component: ViewProfile },
      { path: "profile/:tab", Component: ViewProfile },
      { path: "evidence/kpi-tracking", Component: HREvidenceKPI },
      { path: "evidence/rca", Component: HREvidenceRCA },
      { path: "evidence/smart-goals", Component: HREvidenceSmart },
      { path: "evidence/management-interview", Component: HREvidenceInterview },
      {
        path: "management-interview/assessment",
        Component: SupervisorMonitoringManagementInterview,
      },
      { path: "modules", Component: HRModuleActivation },
      { path: "override", Component: HRManagementOverride },
      { path: "override/:tab", Component: HRManagementOverride },
      { path: "settings/kpi", Component: HRSettingKPIPage },
      { path: "settings/kpi/:tab", Component: HRSettingKPIPage },
      { path: "approvals/settings/kpi", Component: HRSettingKPIPage },
      { path: "approvals/settings/kpi/:tab", Component: HRSettingKPIPage },
      { path: "settings/open-lock", Component: OpenLockPage },
      { path: "settings/open-lock/:tab", Component: OpenLockPage },
      { path: "settings/scores-calibration", Component: ScoresCalibration },
      { path: "settings/cycle", Component: CycleManagement },
      { path: "settings/approval-management", Component: HRApprovalManagement },
      { path: "settings/approval-management/:tab", Component: HRApprovalManagement },
      { path: "settings/user-management", Component: UserManagementPage },
      { path: "settings/user-management/login", Component: LoginManagementPage },
      { path: "settings/user-management/:tab", Component: UserManagementPage },
      { path: "settings/access-management", Component: AccessManagementPage },
      { path: "settings/menu-management", Component: MenuManagementPage },
      { path: "settings/login-management", Component: LoginManagementPage },
      { path: "settings/notification-management", Component: NotificationManagementPage },
      { path: "settings/notification-management/:tab", Component: NotificationManagementPage },
      { path: "settings/notifications", Component: NotificationManagementPage },
      { path: "settings/notifications/:tab", Component: NotificationManagementPage },
      { path: "settings/audit-trail", Component: AuditTrailPage },
      { path: "settings/data-sync", Component: DataSyncPage },
      { path: "settings/archive", Component: ArchivePage },
      { path: "settings/master/appraisal-form", Component: MasterAppraisalForm },
      { path: "settings/master/managerial-skill", Component: MasterManagerialSkill },
      { path: "settings/master/company", Component: MasterCompanyPage },
      { path: "settings/master/kpi", Component: MasterKPIPage },
      { path: "settings/master/kpi/:tab", Component: MasterKPIPage },
      { path: "settings/master/kpi/:tab/:subtab", Component: MasterKPIPage },
      { path: "*", Component: Placeholder },
    ],
  },
  {
    path: "/employee",
    Component: AppLayout,
    ErrorBoundary: RouteErrorFallback,
    children: [
      { index: true, Component: StaffDashboard },
      { path: "dashboard", Component: StaffDashboard },
      { path: "dashboard/my", Component: StaffDashboard },
      { path: "dashboard/:tab", Component: SupervisorDashboard },
      { path: "analytics", Component: AnalyticsDashboard },
      { path: "analytics/:tab", Component: AnalyticsDashboard },
      { path: "executive-summary", Component: AnalyticsDashboard },
      { path: "profile", Component: StaffViewProfile },
      { path: "profile/:tab", Component: StaffViewProfile },
      { path: "appraisal", Component: StaffMyPA },
      { path: "appraisal/:tab", Component: StaffMyPA },
      { path: "setting", Component: StaffSettingPage },
      { path: "setting/kpi", Component: EmployeeSettingKPIPage },
      { path: "setting/kpi/:tab", Component: EmployeeSettingKPIPage },
      { path: "setting/smart-goals", Component: SMARTGoalsPage },
      { path: "setting/project", Component: ProjectOutsidePage },
      { path: "measurement", Component: StaffMeasurementPage },
      { path: "measurement/kpi-tracking", Component: KPIPage },
      { path: "measurement/rca", Component: RCAPage },
      { path: "measurement/smart-goals", Component: SmartGoalsCheckInPage },
      {
        path: "measurement/smart-goals-review",
        Component: SmartGoalsApproverReview,
      },
      { path: "measurement/appraisal-form", Component: AppraisalForm },
      {
        path: "measurement/project",
        Component: ProjectOutsideCombinedPage,
      },
      {
        path: "measurement/project-outside",
        Component: ProjectOutsideCombinedPage,
      },
      {
        path: "measurement/managerial-skill",
        Component: SupervisorManagerialSkillCheckIn,
      },
      {
        path: "measurement/inter-department-feedback",
        Component: InterDepartmentFeedback,
      },
      { path: "measurement/inter-department-feedback/:tab", Component: InterDepartmentFeedback },
      { path: "approvals", Component: SupervisorApprovals },
      { path: "approvals/delegation", Component: ApprovalsDelegationPage },
      { path: "approvals/measurement", Component: SupervisorApprovals },
      { path: "approvals/measurement/:tab", Component: SupervisorApprovals },
      { path: "approvals/setting", Component: SupervisorApprovals },
      { path: "approvals/setting/:tab", Component: SupervisorApprovals },
      {
        path: "approvals/management-interview",
        Component: SupervisorMonitoringManagementInterview,
      },
      { path: "approvals/calibration", Component: BODCalibrationApproval },
      { path: "approvals/calibration/adjustment", Component: BODCalibrationApproval },
      { path: "approvals/calibration/setting", Component: CalibrationSettingApproval },
      { path: "appraisals", Component: SupervisorApprovals },
      { path: "appraisals/setting", Component: SupervisorApprovals },
      { path: "appraisals/setting/:tab", Component: SupervisorApprovals },
      {
        path: "appraisals/management-interview",
        Component: SupervisorMonitoringManagementInterview,
      },
      { path: "monitoring/kpi", Component: SupervisorMonitoringKPI },
      { path: "monitoring/smart-goals", Component: SupervisorMonitoringSmartGoals },
      { path: "monitoring/appraisal-form", Component: SupervisorMonitoringAppraisalForm },
      { path: "monitoring/project", Component: SupervisorMonitoringProject },
      { path: "monitoring/managerial-skill", Component: SupervisorMonitoringManagerialSkill },
      { path: "monitoring/management-interview", Component: SupervisorMonitoringManagementInterviewNoAssess },
      { path: "monitoring/inter-department-feedback", Component: SupervisorMonitoringInterDeptFeedback },
      { path: "summary", Component: SupervisorAppraisalSummary },
      { path: "calibration/setting", Component: CalibrationSetting },
      { path: "calibration/setting/:mainTab", Component: CalibrationSetting },
      { path: "calibration/setting/:mainTab/:entitySlug", Component: CalibrationSetting },
      { path: "calibration/verification", Component: YearEndVerification },
      { path: "calibration/adjustment", Component: CalibrationAdjustment },
      { path: "calibration/adjustment/:tab", Component: CalibrationAdjustment },
      { path: "calibration/team-performance", Component: SupervisorCalibration },
      { path: "calibration/management-interview", Component: SupervisorManagementInterviewCheckIn },
      { path: "history", Component: SupervisorCycleHistory },
      { path: "documents", Component: DocumentsPage },
      { path: "help-feedback", Component: FeedbackFormPage },
      { path: "help-feedback/form", Component: FeedbackFormPage },
      { path: "help-feedback/follow-up", Component: FeedbackFollowUpPage },
      { path: "help-feedback/*", Component: HelpFeedbackMalformedRedirect },
      { path: "feedback", Component: FeedbackFormPage },
      { path: "feedback/form", Component: FeedbackFormPage },
      { path: "feedback/follow-up", Component: FeedbackFollowUpPage },
      { path: "documents/:tab", Component: DocumentsPage },
      { path: "evidence/kpi-tracking", Component: HREvidenceKPI },
      { path: "evidence/rca", Component: HREvidenceRCA },
      { path: "evidence/smart-goals", Component: HREvidenceSmart },
      { path: "evidence/management-interview", Component: HREvidenceInterview },
      { path: "management-interview/assessment", Component: SupervisorMonitoringManagementInterview },
      { path: "modules", Component: HRModuleActivation },
      { path: "override", Component: HRManagementOverride },
      { path: "override/:tab", Component: HRManagementOverride },
      { path: "settings/kpi", Component: HRSettingKPIPage },
      { path: "settings/kpi/:tab", Component: HRSettingKPIPage },
      { path: "approvals/settings/kpi", Component: HRSettingKPIPage },
      { path: "approvals/settings/kpi/:tab", Component: HRSettingKPIPage },
      { path: "settings/open-lock", Component: OpenLockPage },
      { path: "settings/open-lock/:tab", Component: OpenLockPage },
      { path: "settings/scores-calibration", Component: ScoresCalibration },
      { path: "settings/cycle", Component: CycleManagement },
      { path: "settings/approval-management", Component: HRApprovalManagement },
      { path: "settings/approval-management/:tab", Component: HRApprovalManagement },
      { path: "settings/user-management", Component: UserManagementPage },
      { path: "settings/user-management/login", Component: LoginManagementPage },
      { path: "settings/user-management/:tab", Component: UserManagementPage },
      { path: "settings/access-management", Component: AccessManagementPage },
      { path: "settings/menu-management", Component: MenuManagementPage },
      { path: "settings/login-management", Component: LoginManagementPage },
      { path: "settings/notification-management", Component: NotificationManagementPage },
      { path: "settings/notification-management/:tab", Component: NotificationManagementPage },
      { path: "settings/notifications", Component: NotificationManagementPage },
      { path: "settings/notifications/:tab", Component: NotificationManagementPage },
      { path: "settings/audit-trail", Component: AuditTrailPage },
      { path: "settings/data-sync", Component: DataSyncPage },
      { path: "settings/archive", Component: ArchivePage },
      { path: "settings/master/appraisal-form", Component: MasterAppraisalForm },
      { path: "settings/master/managerial-skill", Component: MasterManagerialSkill },
      { path: "settings/master/company", Component: MasterCompanyPage },
      { path: "settings/master/kpi", Component: MasterKPIPage },
      { path: "settings/master/kpi/:tab", Component: MasterKPIPage },
      { path: "settings/master/kpi/:tab/:subtab", Component: MasterKPIPage },
      { path: "*", Component: Placeholder },
    ],
  },
  {
    path: "/bod",
    Component: AppLayout,
    ErrorBoundary: RouteErrorFallback,
    children: [
      { index: true, Component: BODAnalyticsDashboard },
      { path: "analytics", Component: BODAnalyticsDashboard },
      { path: "analytics/:tab", Component: BODAnalyticsDashboard },
      { path: "executive-summary", Component: BODAnalyticsDashboard },
      { path: "dashboard", Component: SupervisorDashboard },
      { path: "dashboard/my", Component: SupervisorDashboard },
      { path: "dashboard/:tab", Component: SupervisorDashboard },
      { path: "appraisal", Component: SupervisorMyPerformanceAppraisal },
      { path: "appraisal/:tab", Component: SupervisorMyPerformanceAppraisal },
      { path: "setting", Component: StaffSettingPage },
      { path: "setting/kpi", Component: SupervisorSettingKPIPage },
      { path: "setting/kpi/:tab", Component: SupervisorSettingKPIPage },
      { path: "setting/smart-goals", Component: SMARTGoalsPage },
      { path: "setting/project", Component: ProjectOutsidePage },
      { path: "measurement", Component: StaffMeasurementPage },
      { path: "measurement/kpi-tracking", Component: KPIPage },
      { path: "measurement/smart-goals", Component: SmartGoalsCheckInPage },
      { path: "measurement/smart-goals-review", Component: SmartGoalsApproverReview },
      { path: "measurement/appraisal-form", Component: AppraisalForm },
      { path: "measurement/rca", Component: RCAPage },
      { path: "measurement/project", Component: ProjectOutsideCombinedPage },
      { path: "measurement/project-outside", Component: ProjectOutsideCombinedPage },
      { path: "measurement/managerial-skill", Component: SupervisorManagerialSkillCheckIn },
      { path: "measurement/inter-department-feedback", Component: InterDepartmentFeedback },
      { path: "measurement/inter-department-feedback/:tab", Component: InterDepartmentFeedback },
      { path: "approvals", Component: BODHRApprovals },
      { path: "approvals/delegation", Component: ApprovalsDelegationPage },
      { path: "approvals/measurement", Component: BODHRApprovals },
      { path: "approvals/measurement/:tab", Component: BODHRApprovals },
      { path: "approvals/setting", Component: BODHRApprovals },
      { path: "approvals/setting/:tab", Component: BODHRApprovals },
      {
        path: "approvals/management-interview",
        Component: SupervisorMonitoringManagementInterview,
      },
      { path: "approvals/calibration", Component: BODCalibrationApproval },
      { path: "approvals/calibration/adjustment", Component: BODCalibrationApproval },
      { path: "approvals/calibration/setting", Component: CalibrationSettingApproval },
      { path: "monitoring/kpi", Component: BODMonitoringKPI },
      { path: "monitoring/smart-goals", Component: BODMonitoringSmartGoals },
      {
        path: "monitoring/appraisal-form",
        Component: BODMonitoringAppraisalForm,
      },
      { path: "monitoring/project", Component: BODMonitoringProject },
      {
        path: "monitoring/managerial-skill",
        Component: BODMonitoringManagerialSkill,
      },
      {
        path: "monitoring/management-interview",
        Component: BODMonitoringManagementInterview,
      },
      {
        path: "monitoring/inter-department-feedback",
        Component: SupervisorMonitoringInterDeptFeedback,
      },
      { path: "summary", Component: BODAppraisalSummary },
      { path: "calibration/setting", Component: CalibrationSetting },
      { path: "calibration/setting/:mainTab", Component: CalibrationSetting },
      { path: "calibration/setting/:mainTab/:entitySlug", Component: CalibrationSetting },
      { path: "calibration/verification", Component: YearEndVerification },
      { path: "calibration/adjustment", Component: BODCalibrationAdjustment },
      { path: "calibration/adjustment/:tab", Component: BODCalibrationAdjustment },
      { path: "calibration/team-performance", Component: SupervisorCalibration },
      {
        path: "calibration/management-interview",
        Component: SupervisorManagementInterviewCheckIn,
      },
      {
        path: "management-interview/assessment",
        Component: SupervisorMonitoringManagementInterview,
      },
      { path: "evidence/kpi-tracking", Component: HREvidenceKPI },
      { path: "evidence/rca", Component: HREvidenceRCA },
      { path: "evidence/smart-goals", Component: HREvidenceSmart },
      { path: "evidence/management-interview", Component: HREvidenceInterview },
      { path: "modules", Component: HRModuleActivation },
      { path: "override", Component: HRManagementOverride },
      { path: "override/:tab", Component: HRManagementOverride },
      { path: "settings/kpi", Component: HRSettingKPIPage },
      { path: "settings/kpi/:tab", Component: HRSettingKPIPage },
      { path: "approvals/settings/kpi", Component: HRSettingKPIPage },
      { path: "approvals/settings/kpi/:tab", Component: HRSettingKPIPage },
      { path: "settings/open-lock", Component: OpenLockPage },
      { path: "settings/open-lock/:tab", Component: OpenLockPage },
      { path: "settings/scores-calibration", Component: ScoresCalibration },
      { path: "settings/cycle", Component: CycleManagement },
      { path: "settings/approval-management", Component: HRApprovalManagement },
      { path: "settings/approval-management/:tab", Component: HRApprovalManagement },
      { path: "settings/user-management", Component: UserManagementPage },
      { path: "settings/user-management/login", Component: LoginManagementPage },
      { path: "settings/user-management/:tab", Component: UserManagementPage },
      { path: "settings/access-management", Component: AccessManagementPage },
      { path: "settings/menu-management", Component: MenuManagementPage },
      { path: "settings/login-management", Component: LoginManagementPage },
      { path: "settings/notification-management", Component: NotificationManagementPage },
      { path: "settings/notification-management/:tab", Component: NotificationManagementPage },
      { path: "settings/notifications", Component: NotificationManagementPage },
      { path: "settings/notifications/:tab", Component: NotificationManagementPage },
      { path: "settings/audit-trail", Component: AuditTrailPage },
      { path: "settings/data-sync", Component: DataSyncPage },
      { path: "settings/archive", Component: ArchivePage },
      { path: "settings/master/appraisal-form", Component: MasterAppraisalForm },
      { path: "settings/master/managerial-skill", Component: MasterManagerialSkill },
      { path: "settings/master/company", Component: MasterCompanyPage },
      { path: "settings/master/kpi", Component: MasterKPIPage },
      { path: "settings/master/kpi/:tab", Component: MasterKPIPage },
      { path: "settings/master/kpi/:tab/:subtab", Component: MasterKPIPage },
      { path: "documents", Component: DocumentsPage },
      { path: "help-feedback", Component: FeedbackFormPage },
      { path: "help-feedback/form", Component: FeedbackFormPage },
      { path: "help-feedback/follow-up", Component: FeedbackFollowUpPage },
      { path: "help-feedback/*", Component: HelpFeedbackMalformedRedirect },
      { path: "feedback", Component: FeedbackFormPage },
      { path: "feedback/form", Component: FeedbackFormPage },
      { path: "feedback/follow-up", Component: FeedbackFollowUpPage },
      { path: "documents/:tab", Component: DocumentsPage },
      { path: "profile", Component: ViewProfile },
      { path: "profile/:tab", Component: ViewProfile },
      { path: "history", Component: HRCycleHistory },
      { path: "*", Component: Placeholder },
    ],
  },
  {
    path: "/dashboard",
    Component: AppLayout,
    ErrorBoundary: RouteErrorFallback,
    children: [
      { index: true, Component: SupervisorDashboard },
      { path: ":tab", Component: SupervisorDashboard },
    ],
  },
  {
    path: "/settings",
    Component: AppLayout,
    ErrorBoundary: RouteErrorFallback,
    children: [
      { path: "user-management", Component: UserManagementPage },
      { path: "user-management/login", Component: LoginManagementPage },
      { path: "user-management/:tab", Component: UserManagementPage },
      { path: "access-management", Component: AccessManagementPage },
      { path: "menu-management", Component: MenuManagementPage },
      { path: "login-management", Component: LoginManagementPage },
      { path: "notification-management", Component: NotificationManagementPage },
      { path: "notification-management/:tab", Component: NotificationManagementPage },
      { path: "notifications", Component: NotificationManagementPage },
      { path: "notifications/:tab", Component: NotificationManagementPage },
      { path: "data-sync", Component: DataSyncPage },
      { path: "audit-trail", Component: AuditTrailPage },
      { path: "archive", Component: ArchivePage },
      { path: "cycle", Component: CycleManagement },
      { path: "approval-management", Component: HRApprovalManagement },
      { path: "approval-management/:tab", Component: HRApprovalManagement },
      { path: "scores-calibration", Component: ScoresCalibration },
      { path: "open-lock", Component: OpenLockPage },
      { path: "open-lock/:tab", Component: OpenLockPage },
      { path: "master/company", Component: MasterCompanyPage },
      { path: "master/kpi", Component: MasterKPIPage },
      { path: "master/kpi/:tab", Component: MasterKPIPage },
      { path: "master/kpi/:tab/:subtab", Component: MasterKPIPage },
    ],
  },
  {
    path: "/help-feedback",
    Component: AppLayout,
    ErrorBoundary: RouteErrorFallback,
    children: [
      { index: true, Component: FeedbackFormPage },
      { path: "form", Component: FeedbackFormPage },
      { path: "follow-up", Component: FeedbackFollowUpPage },
      { path: "*", Component: HelpFeedbackMalformedRedirect },
    ],
  },
  {
    path: "/calibration",
    Component: AppLayout,
    ErrorBoundary: RouteErrorFallback,
    children: [
      { path: "management-interview", Component: SupervisorManagementInterviewCheckIn },
      { path: "verification", Component: YearEndVerification },
      { path: "setting", Component: CalibrationSetting },
      { path: "adjustment", Component: CalibrationAdjustment },
    ],
  },
  {
    path: "/approvals",
    Component: AppLayout,
    ErrorBoundary: RouteErrorFallback,
    children: [
      { path: "management-interview", Component: SupervisorMonitoringManagementInterview },
      { path: "calibration/setting", Component: CalibrationSettingApproval },
      { path: "calibration/adjustment", Component: BODCalibrationApproval },
      { path: "calibration", Component: BODCalibrationApproval },
      { path: "settings/kpi", Component: HRSettingKPIPage },
      { path: "settings/kpi/:tab", Component: HRSettingKPIPage },
    ],
  },
  {
    path: "*",
    Component: LoginPage,
    ErrorBoundary: RouteErrorFallback,
  },
])
