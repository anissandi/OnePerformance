import {
  getActiveUser,
  resolveEffectiveUserGrouping,
  resolvePortalPathForRole,
  type ManagedUser,
} from "../store/authStore";
import { hasRolePermission } from "../pages/hr/settings/AccessManagement";
import { isMenuVisibleInMenuManagement } from "../pages/hr/settings/MenuManagement";

/**
 * Menentukan halaman utama (default landing route) setelah login / saat membuka aplikasi:
 * - Default utama adalah **Appraisal Analytics** jika role user mempunyai & diberi akses Appraisal Analytics
 *   (atau Executive Summary bila hanya tab Executive Summary yang diizinkan).
 * - Jika role tidak mempunyai atau tidak diberi akses Appraisal Analytics, default-nya adalah **Dashboard**.
 */
export function resolveDefaultLandingPathForUser(user?: ManagedUser | null): string {
  const u = user ?? getActiveUser();
  const role = u?.role || "Employee";
  const portal = resolvePortalPathForRole(
    role,
    u?.position ?? "",
    u ? resolveEffectiveUserGrouping(u) : "",
  );

  const menuAnalyticsVisible = isMenuVisibleInMenuManagement("analytics");
  const canViewAppraisalTab =
    menuAnalyticsVisible &&
    isMenuVisibleInMenuManagement("analytics_appraisal") &&
    (hasRolePermission(role, "analytics_appraisal", "view") ||
      hasRolePermission(role, "analytics", "view") ||
      Boolean(u?.isHrUnitChecker));
  const canViewExecutiveTab =
    menuAnalyticsVisible &&
    isMenuVisibleInMenuManagement("analytics_executive_summary") &&
    hasRolePermission(role, "analytics_executive_summary", "view");

  if (canViewAppraisalTab) {
    return portal === "/hr" || portal === "/bod" ? portal : `${portal}/analytics`;
  }
  if (canViewExecutiveTab) {
    return `${portal}/analytics/executive-summary`;
  }

  // Fallback ke Dashboard apabila role tidak mempunyai / tidak diberi akses Appraisal Analytics
  return portal === "/hr" || portal === "/bod" ? `${portal}/dashboard` : portal;
}
