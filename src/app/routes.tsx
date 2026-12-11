import { lazy, useEffect, useState } from "react"
import { Navigate, createBrowserRouter, useLocation, useRouteError } from "react-router"
const LoginPage = lazy(() => import("./pages/LoginPage").then((m) => ({ default: m.LoginPage })));
import { AppLayout } from "./components/Layout"
const AnalyticsDashboard = lazy(() => import("./pages/hr/AnalyticsDashboard").then((m) => ({ default: m.AnalyticsDashboard })));
const HRApprovals = lazy(() => import("./pages/hr/Approvals").then((m) => ({ default: m.HRApprovals })));
const HRModuleActivation = lazy(() => import("./pages/hr/ModuleActivation").then((m) => ({ default: m.HRModuleActivation })));
const HRManagementOverride = lazy(() => import("./pages/hr/ManagementOverride").then((m) => ({ default: m.HRManagementOverride })));
const AppraisalForm = lazy(() => import("./pages/employee/AppraisalForm").then((m) => ({ default: m.AppraisalForm })));
const SMARTGoalsPage = lazy(() => import("./pages/employee/SMARTGoals").then((m) => ({ default: m.SMARTGoalsPage })));
const KPIPage = lazy(() => import("./pages/employee/KPIPage").then((m) => ({ default: m.KPIPage })));
const RCAPage = lazy(() => import("./pages/employee/RCAPage").then((m) => ({ default: m.RCAPage })));
const SupervisorDashboard = lazy(() => import("./pages/supervisor/Dashboard").then((m) => ({ default: m.SupervisorDashboard })));
const ProjectOutsidePage = lazy(() => import("./pages/employee/ProjectOutsidePage").then((m) => ({ default: m.ProjectOutsidePage })));
const ProjectOutsideCombinedPage = lazy(() => import("./pages/shared/ProjectOutsideCombinedPage").then((m) => ({ default: m.ProjectOutsideCombinedPage })));
const DocumentsPage = lazy(() => import("./pages/shared/DocumentsPage").then((m) => ({ default: m.DocumentsPage })));
const ViewProfile = lazy(() => import("./pages/shared/ViewProfile").then((m) => ({ default: m.ViewProfile })));
const ApprovalsDelegationPage = lazy(() => import("./pages/hr/ApprovalManagement").then((m) => ({ default: m.ApprovalsDelegationPage })));
const HRApprovalManagement = lazy(() => import("./pages/hr/ApprovalManagement").then((m) => ({ default: m.HRApprovalManagement })));
const HRSettingKPIPage = lazy(() => import("./pages/hr/setting/KPISetting").then((m) => ({ default: m.HRSettingKPIPage })));
const OpenLockPage = lazy(() => import("./pages/hr/setting/OpenLock").then((m) => ({ default: m.OpenLockPage })));
const ScoresCalibration = lazy(() => import("./pages/hr/ScoresCalibration").then((m) => ({ default: m.ScoresCalibration })));
const CalibrationSetting = lazy(() => import("./pages/hr/CalibrationSetting").then((m) => ({ default: m.CalibrationSetting })));
const CalibrationAdjustment = lazy(() => import("./pages/hr/CalibrationAdjustment").then((m) => ({ default: m.CalibrationAdjustment })));
const HRMonitoringKPI = lazy(() => import("./pages/hr/monitoring/KPIMonitoring").then((m) => ({ default: m.HRMonitoringKPI })));
const HRMonitoringSmartGoals = lazy(() => import("./pages/hr/monitoring/SmartGoalsMonitoring").then((m) => ({ default: m.HRMonitoringSmartGoals })));
const HRMonitoringAppraisalForm = lazy(() => import("./pages/hr/monitoring/AppraisalFormMonitoring").then((m) => ({ default: m.HRMonitoringAppraisalForm })));
const HRMonitoringProject = lazy(() => import("./pages/hr/monitoring/ProjectMonitoring").then((m) => ({ default: m.HRMonitoringProject })));
const HRMonitoringManagerialSkill = lazy(() => import("./pages/hr/monitoring/ManagerialSkillMonitoring").then((m) => ({ default: m.HRMonitoringManagerialSkill })));
const HRMonitoringManagementInterview = lazy(() => import("./pages/hr/monitoring/ManagementInterviewMonitoring").then((m) => ({ default: m.HRMonitoringManagementInterview })));
const SupervisorManagerialSkillCheckIn = lazy(() => import("./pages/supervisor/ManagerialSkillCheckIn").then((m) => ({ default: m.SupervisorManagerialSkillCheckIn })));
const SupervisorManagementInterviewCheckIn = lazy(() => import("./pages/supervisor/ManagementInterviewCheckIn").then((m) => ({ default: m.SupervisorManagementInterviewCheckIn })));
const SupervisorMonitoringKPI = lazy(() => import("./pages/supervisor/monitoring/KPIMonitoring").then((m) => ({ default: m.SupervisorMonitoringKPI })));
const SupervisorMonitoringSmartGoals = lazy(() => import("./pages/supervisor/monitoring/SmartGoalsMonitoring").then((m) => ({ default: m.SupervisorMonitoringSmartGoals })));
const SupervisorMonitoringAppraisalForm = lazy(() => import("./pages/supervisor/monitoring/AppraisalFormMonitoring").then((m) => ({ default: m.SupervisorMonitoringAppraisalForm })));
const SupervisorMonitoringProject = lazy(() => import("./pages/supervisor/monitoring/ProjectMonitoring").then((m) => ({ default: m.SupervisorMonitoringProject })));
const SupervisorMonitoringManagerialSkill = lazy(() => import("./pages/supervisor/monitoring/ManagerialSkillMonitoring").then((m) => ({ default: m.SupervisorMonitoringManagerialSkill })));
const SupervisorMonitoringManagementInterview = lazy(() => import("./pages/supervisor/monitoring/ManagementInterviewMonitoring").then((m) => ({ default: m.SupervisorMonitoringManagementInterview })));
const SupervisorMonitoringInterDeptFeedback = lazy(() => import("./pages/supervisor/monitoring/InterDepartmentFeedbackMonitoring").then((m) => ({ default: m.SupervisorMonitoringInterDeptFeedback })));
const LoginManagementPage = lazy(() => import("./pages/hr/settings/UserManagement").then((m) => ({ default: m.LoginManagementPage })));
const UserManagementPage = lazy(() => import("./pages/hr/settings/UserManagement").then((m) => ({ default: m.UserManagementPage })));
const AccessManagementPage = lazy(() => import("./pages/hr/settings/AccessManagement").then((m) => ({ default: m.AccessManagementPage })));
const MenuManagementPage = lazy(() => import("./pages/hr/settings/MenuManagement").then((m) => ({ default: m.MenuManagementPage })));
const NotificationManagementPage = lazy(() => import("./pages/hr/settings/NotificationManagement").then((m) => ({ default: m.NotificationManagementPage })));
const AuditTrailPage = lazy(() => import("./pages/hr/settings/AuditTrail").then((m) => ({ default: m.AuditTrailPage })));
const DataSyncPage = lazy(() => import("./pages/hr/settings/DataSync").then((m) => ({ default: m.DataSyncPage })));
const ArchivePage = lazy(() => import("./pages/hr/settings/ArchivePage").then((m) => ({ default: m.ArchivePage })));
const FeedbackFormPage = lazy(() => import("./pages/shared/FeedbackPage").then((m) => ({ default: m.FeedbackFormPage })));
const FeedbackFollowUpPage = lazy(() => import("./pages/shared/FeedbackPage").then((m) => ({ default: m.FeedbackFollowUpPage })));
const CalibrationSettingApproval = lazy(() => import("./pages/bod/CalibrationSettingApproval").then((m) => ({ default: m.CalibrationSettingApproval })));
const MasterAppraisalForm = lazy(() => import("./pages/hr/settings/MasterAppraisalForm").then((m) => ({ default: m.MasterAppraisalForm })));
const MasterManagerialSkill = lazy(() => import("./pages/hr/settings/MasterManagerialSkill").then((m) => ({ default: m.MasterManagerialSkill })));
const MasterKPIPage = lazy(() => import("./pages/hr/settings/MasterKPI").then((m) => ({ default: m.MasterKPIPage })));
const MasterCompanyPage = lazy(() => import("./pages/hr/settings/MasterCompany").then((m) => ({ default: m.MasterCompanyPage })));
const SupervisorSettingKPIPage = lazy(() => import("./pages/supervisor/setting/KPISetting").then((m) => ({ default: m.SupervisorSettingKPIPage })));
const SmartGoalsCheckInPage = lazy(() => import("./pages/supervisor/SmartGoalsCheckIn").then((m) => ({ default: m.SmartGoalsCheckInPage })));
const SmartGoalsApproverReview = lazy(() => import("./pages/supervisor/SmartGoalsApproverReview").then((m) => ({ default: m.SmartGoalsApproverReview })));
const SupervisorApprovals = lazy(() => import("./pages/supervisor/Approvals").then((m) => ({ default: m.SupervisorApprovals })));
const SupervisorMyPerformanceAppraisal = lazy(() => import("./pages/supervisor/MyPerformanceAppraisal").then((m) => ({ default: m.SupervisorMyPerformanceAppraisal })));
const PerformanceAppraisalSummary = lazy(() => import("./pages/shared/PerformanceAppraisalSummary").then((m) => ({ default: m.PerformanceAppraisalSummary })));
const StaffDashboard = lazy(() => import("./pages/staff/StaffDashboard").then((m) => ({ default: m.StaffDashboard })));
const StaffMyPA = lazy(() => import("./pages/staff/StaffMyPA").then((m) => ({ default: m.StaffMyPA })));
const StaffSettingPage = lazy(() => import("./pages/staff/StaffSettingPage").then((m) => ({ default: m.StaffSettingPage })));
const StaffMeasurementPage = lazy(() => import("./pages/staff/StaffMeasurementPage").then((m) => ({ default: m.StaffMeasurementPage })));
const StaffViewProfile = lazy(() => import("./pages/staff/StaffViewProfile").then((m) => ({ default: m.StaffViewProfile })));
const EmployeeSettingKPIPage = lazy(() => import("./pages/staff/EmployeeSettingKPIPage").then((m) => ({ default: m.EmployeeSettingKPIPage })));
const InterDepartmentFeedback = lazy(() => import("./pages/supervisor/InterDepartmentFeedback").then((m) => ({ default: m.InterDepartmentFeedback })));
const FeedbackApprovalsPage = lazy(() => import("./pages/shared/FeedbackApprovalsPage").then((m) => ({ default: m.FeedbackApprovalsPage })));
const BODCalibrationApproval = lazy(() => import("./pages/bod/CalibrationApproval").then((m) => ({ default: m.BODCalibrationApproval })));
const SupervisorCalibration = lazy(() => import("./pages/supervisor/Calibration").then((m) => ({ default: m.SupervisorCalibration })));
const YearEndVerification = lazy(() => import("./pages/hr/YearEndVerification").then((m) => ({ default: m.YearEndVerification })));
const CycleManagement = lazy(() => import("./pages/hr/CycleManagement").then((m) => ({ default: m.CycleManagement })));
const HRCycleHistory = lazy(() => import("./pages/shared/CycleHistory").then((m) => ({ default: m.HRCycleHistory })));
const SupervisorCycleHistory = lazy(() => import("./pages/shared/CycleHistory").then((m) => ({ default: m.SupervisorCycleHistory })));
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
  return <HRMonitoringManagementInterview />
}
import { Placeholder } from "./components/Placeholder"
const EvidencePage = lazy(() => import("./pages/hr/evidence/EvidencePage").then((m) => ({ default: m.EvidencePage })));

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
