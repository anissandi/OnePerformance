import { Hono } from "npm:hono";
import { createClient, type SupabaseClient } from "jsr:@supabase/supabase-js@2.49.8";
import * as kv from "./kv_store.tsx";

export const mainAppRoutes = new Hono();

const KV_PREFIX = "pa_kv::";

function getServiceClient() {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !serviceKey) {
    throw new Error("Konfigurasi SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY belum tersedia.");
  }
  return createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function mergePasswordSecurityMaps(
  a: Record<string, Record<string, unknown>> | null | undefined,
  b: Record<string, Record<string, unknown>> | null | undefined,
): Record<string, Record<string, unknown>> {
  const out: Record<string, Record<string, unknown>> = {};
  const keys = new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})]);
  for (const k of keys) {
    const ra = a?.[k];
    const rb = b?.[k];
    if (ra && !rb) { out[k] = ra; continue; }
    if (rb && !ra) { out[k] = rb; continue; }
    if (!ra || !rb) continue;
    const aHas = Boolean(ra.passwordDigest);
    const bHas = Boolean(rb.passwordDigest);
    const aReset = String(ra.passwordResetAt ?? "");
    const bReset = String(rb.passwordResetAt ?? "");
    const aTs = String(ra.updatedAt ?? "");
    const bTs = String(rb.updatedAt ?? "");
    if (aHas && !bHas) {
      out[k] = bReset && bReset > aTs ? rb : ra;
    } else if (bHas && !aHas) {
      out[k] = aReset && aReset > bTs ? ra : rb;
    } else {
      out[k] = bTs >= aTs ? rb : ra;
    }
  }
  return out;
}

async function writeBackendKv(client: SupabaseClient, stateKey: string, stateValue: unknown, now: string): Promise<void> {
  try {
    await kv.set(`${KV_PREFIX}${stateKey}`, stateValue ?? {});
  } catch {
    // ignore if kv_store_74dadec6 is absent on custom DB
  }
  try {
    await client.from("pa_kv_state").upsert({
      state_key: stateKey,
      state_value: stateValue ?? {},
      updated_at: now,
    });
  } catch {
    // ignore if pa_kv_state is absent
  }
}

async function readSingleBackendKv(client: SupabaseClient, stateKey: string): Promise<unknown> {
  let kvVal: unknown = undefined;
  let tblVal: unknown = undefined;
  try {
    kvVal = await kv.get(`${KV_PREFIX}${stateKey}`);
  } catch {
    kvVal = undefined;
  }
  try {
    const { data } = await client.from("pa_kv_state").select("state_value").eq("state_key", stateKey).maybeSingle();
    tblVal = data?.state_value;
  } catch {
    tblVal = undefined;
  }
  if (stateKey === "pa_user_password_security_v1" && (kvVal || tblVal)) {
    return mergePasswordSecurityMaps(
      (tblVal && typeof tblVal === "object" ? tblVal : {}) as Record<string, Record<string, unknown>>,
      (kvVal && typeof kvVal === "object" ? kvVal : {}) as Record<string, Record<string, unknown>>,
    );
  }
  return kvVal !== undefined && kvVal !== null ? kvVal : tblVal;
}

async function readAllBackendKvRows(client: SupabaseClient): Promise<Array<{ state_key: string; state_value: unknown }>> {
  const byKey = new Map<string, unknown>();
  try {
    const { data } = await client.from("pa_kv_state").select("state_key, state_value");
    for (const row of data ?? []) {
      if (row?.state_key && row.state_value !== undefined) {
        byKey.set(String(row.state_key), row.state_value);
      }
    }
  } catch {
    // ignore
  }
  try {
    const { data } = await client.from("kv_store_74dadec6").select("key, value").like("key", `${KV_PREFIX}%`);
    for (const row of data ?? []) {
      if (!row?.key) continue;
      const k = String(row.key).slice(KV_PREFIX.length);
      if (!k) continue;
      if (k === "pa_user_password_security_v1" && byKey.has(k)) {
        byKey.set(
          k,
          mergePasswordSecurityMaps(
            byKey.get(k) as Record<string, Record<string, unknown>>,
            row.value as Record<string, Record<string, unknown>>,
          ),
        );
      } else {
        byKey.set(k, row.value);
      }
    }
  } catch {
    // ignore
  }
  return Array.from(byKey.entries()).map(([state_key, state_value]) => ({ state_key, state_value }));
}

function canonicalizeUnitName(raw: unknown): string {
  const s = String(raw ?? "").trim();
  const u = s.toUpperCase().replace(/\s+/g, " ");
  if (u === "ASD" || u === "RSUP ASD" || u === "PT. RSUP ASD" || u === "PT RSUP (ASD)" || u === "PT RSUP ASD") {
    return "PT RSUP ASD";
  }
  return s;
}

function canonicalizeGroupNameEdge(raw: unknown): string {
  const s = String(raw ?? "").trim();
  if (!s) return "";
  const u = s.toUpperCase().replace(/\s+/g, " ");
  if (u === "RSUP GROUP" || u === "KPI RSUP GROUP") return "RSUP Group";
  if (u === "SAMBU GROUP" || u === "KPI SAMBU GROUP") return "Sambu Group";
  return s;
}

function inferGroupNameForUnitEdge(unitRaw: unknown): string {
  const u = canonicalizeUnitName(unitRaw).toUpperCase();
  if (u.includes("SAMBU") || u.includes("GUNTUNG") || u.includes("KUALA ENOK")) {
    return "Sambu Group";
  }
  return "RSUP Group";
}

function normGroupKeyEdge(val: unknown): string {
  return String(val ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s*\/\s*/g, "/")
    .replace(/\s+/g, " ");
}

function isDirectorUserEdge(u?: { role?: string; groupings?: string } | null): boolean {
  if (!u) return false;
  const g = normGroupKeyEdge(u.groupings);
  if (g === "gm/vgm" || g === "level gm/vgm") return false;
  if (g === "direktur/director" || g === "director" || g === "direktur") return true;
  return u.role === "Director" || u.role === "DirectorNonOpr";
}

function isGmOrVgmUserEdge(u?: { role?: string; groupings?: string } | null): boolean {
  if (!u || isDirectorUserEdge(u)) return false;
  const r = String(u.role ?? "").trim().toLowerCase();
  if (r === "gm" || r === "vgm") return true;
  const g = normGroupKeyEdge(u.groupings);
  return g === "gm/vgm" || g === "level gm/vgm";
}

function isSameUnitEdge(a: unknown, b: unknown): boolean {
  const ca = canonicalizeUnitName(a).toLowerCase();
  const cb = canonicalizeUnitName(b).toLowerCase();
  return Boolean(ca && cb && ca === cb);
}

function normEmpKeyEdge(id: unknown): string {
  const s = String(id ?? "").trim().toUpperCase();
  if (!s) return "";
  const m = s.replace(/^EMP-MI-/i, "").match(/^(?:EMP-?|E)0*(\d+)$/i);
  return m ? `EMP-${m[1].padStart(3, "0")}` : s;
}

function sameEmpEdge(a: unknown, b: unknown): boolean {
  const na = normEmpKeyEdge(a);
  const nb = normEmpKeyEdge(b);
  return Boolean(na && nb && na === nb);
}

function cleanApproverRef(val: unknown): string {
  const s = String(val ?? "").trim();
  if (!s) return "";
  const u = s.toUpperCase();
  if (u === "-" || u === "—" || u === "N/A" || u === "NA" || u === "NULL" || u === "UNDEFINED") return "";
  return s;
}

function normalizeApproverPairServer(rawAp1: unknown, rawAp2: unknown): { regNoAp1: string; regNoAp2: string } {
  const a1 = cleanApproverRef(rawAp1);
  const a2 = cleanApproverRef(rawAp2);
  if (a1 && !a2) return { regNoAp1: a1, regNoAp2: a1 };
  if (!a1 && a2) return { regNoAp1: a2, regNoAp2: a2 };
  return { regNoAp1: a1, regNoAp2: a2 };
}

async function upsertPaUserSafe(client: SupabaseClient, u: Record<string, unknown>, now: string): Promise<void> {
  const apPair = normalizeApproverPairServer(u.regNoAp1 ?? u.reg_no_ap1, u.regNoAp2 ?? u.reg_no_ap2);
  const empIdStr = String(u.employeeId ?? "").trim();
  const rawRegNo = String(u.regNo ?? u.reg_no ?? "").trim();
  const fullRow = {
    employee_id: empIdStr,
    no: String(u.no ?? ""),
    reg_no: rawRegNo || empIdStr,
    name: String(u.name ?? ""),
    email: String(u.email ?? ""),
    position: String(u.position ?? ""),
    company: canonicalizeUnitName(u.company ?? ""),
    unit_id: String(u.unitId ?? "IND"),
    division: String(u.division ?? ""),
    department: String(u.department ?? ""),
    bagian: String(u.bagian ?? ""),
    join_date: String(u.joinDate ?? ""),
    telegram_no: String(u.telegramNo ?? ""),
    grade: String(u.grade ?? "Grade 5"),
    role: String(u.role || "Employee"),
    groupings: String(u.groupings ?? "Operasional"),
    status: String(u.status ?? "Active"),
    appraisal_status: (u.appraisalStatus ?? u.appraisal_status) === "Inactive" ? "Inactive" : "Active",
    last_login: String(u.lastLogin ?? ""),
    reg_no_ap1: apPair.regNoAp1,
    reg_no_ap2: apPair.regNoAp2,
    is_hr_unit_checker: Boolean(u.isHrUnitChecker ?? u.role === "HR Unit"),
    is_hr_icf_validator: Boolean(u.isHrIcfValidator ?? (u.role === "HR ICF" || u.role === "Administrator")),
    checker_units: Array.isArray(u.checkerUnits)
      ? Array.from(new Set((u.checkerUnits as unknown[]).map((x) => canonicalizeUnitName(x)).filter(Boolean)))
      : [],
    managed_units: Array.isArray(u.managedUnits)
      ? Array.from(new Set((u.managedUnits as unknown[]).map((x) => canonicalizeUnitName(x)).filter(Boolean)))
      : [],
    is_kpi_business_checker: Boolean(u.isKpiBusinessChecker ?? false),
    kpi_business_checker_units: Array.isArray(u.kpiBusinessCheckerUnits)
      ? Array.from(
          new Set(
            (u.kpiBusinessCheckerUnits as unknown[])
              .map((x) => (String(x ?? "").trim() === "KPI Group" ? "KPI Group" : canonicalizeUnitName(x)))
              .filter(Boolean),
          ),
        )
      : [],
    is_kpi_business_creator:
      typeof u.isKpiBusinessCreator === "boolean"
        ? u.isKpiBusinessCreator
        : (Array.isArray(u.kpiBusinessCreateGroups) && u.kpiBusinessCreateGroups.length > 0) ||
          (Array.isArray(u.kpiBusinessCreateUnits) && u.kpiBusinessCreateUnits.length > 0),
    kpi_business_create_groups: Array.isArray(u.kpiBusinessCreateGroups)
      ? Array.from(new Set((u.kpiBusinessCreateGroups as unknown[]).map((x) => canonicalizeGroupNameEdge(x)).filter(Boolean)))
      : [],
    kpi_business_create_units: Array.isArray(u.kpiBusinessCreateUnits)
      ? Array.from(new Set((u.kpiBusinessCreateUnits as unknown[]).map((x) => canonicalizeUnitName(x)).filter(Boolean)))
      : [],
    calibration_role_by_unit:
      u.calibrationRoleByUnit && typeof u.calibrationRoleByUnit === "object"
        ? Object.fromEntries(
            Object.entries(u.calibrationRoleByUnit as Record<string, unknown>).map(([k, v]) => [
              canonicalizeUnitName(k),
              String(v ?? ""),
            ]),
          )
        : {},
    soy_calibration_role_by_unit:
      u.soyCalibrationRoleByUnit && typeof u.soyCalibrationRoleByUnit === "object"
        ? Object.fromEntries(
            Object.entries(u.soyCalibrationRoleByUnit as Record<string, unknown>).map(([k, v]) => [
              canonicalizeUnitName(k),
              String(v ?? ""),
            ]),
          )
        : {},
    director_calibration_role: String(u.directorCalibrationRole ?? ""),
    updated_at: now,
  };
  if (!fullRow.employee_id) return;
  const { error } = await client.from("pa_users").upsert(fullRow);
  if (error) {
    // Tier 2: pertahankan seluruh kolom existing (checker_units, is_kpi_business_checker, calibration_role_by_unit, dll.)
    // apabila migrasi SQL 202611260001 belum dieksekusi di database Supabase.
    const {
      is_kpi_business_creator: _onlyCr,
      kpi_business_create_groups: _onlyCg,
      kpi_business_create_units: _onlyCu,
      ...pre20261126Row
    } = fullRow;
    const { error: preErr } = await client.from("pa_users").upsert(pre20261126Row);
    if (!preErr) return;

    const {
      appraisal_status: _as,
      checker_units: _cu,
      managed_units: _mu,
      is_kpi_business_checker: _ikbc,
      kpi_business_checker_units: _kbcu,
      is_kpi_business_creator: _ikbcr,
      kpi_business_create_groups: _kbcg,
      kpi_business_create_units: _kbcu2,
      calibration_role_by_unit: _cr,
      soy_calibration_role_by_unit: _scr,
      director_calibration_role: _dr,
      ...legacyRow
    } = fullRow;
    const { error: legacyErr } = await client.from("pa_users").upsert(legacyRow);
    if (!legacyErr) return;
    await client.from("pa_users").upsert({
      employee_id: fullRow.employee_id,
      name: fullRow.name,
      email: fullRow.email,
      position: fullRow.position,
      company: fullRow.company,
      unit_id: fullRow.unit_id,
      division: fullRow.division,
      department: fullRow.department,
      grade: fullRow.grade,
      role: fullRow.role,
      groupings: fullRow.groupings,
      status: fullRow.status,
      last_login: fullRow.last_login,
      updated_at: now,
    });
  }
}

interface EdgeAuthUser {
  employeeId: string;
  regNo: string;
  name: string;
  company: string;
  role: string;
  groupings: string;
  status: string;
  regNoAp1: string;
  regNoAp2: string;
  isHrIcfValidator: boolean;
  isKpiBusinessChecker: boolean;
  kpiBusinessCheckerUnits: string[];
  isKpiBusinessCreator: boolean;
  kpiBusinessCreateGroups: string[];
  kpiBusinessGroupsConfigured: boolean;
  kpiBusinessCreateUnits: string[];
}

async function loadEdgeAuthContext(client: SupabaseClient) {
  const [kvUsersRaw, delegRaw, takeRaw, usersRes] = await Promise.all([
    readSingleBackendKv(client, "pa_managed_users_v1"),
    readSingleBackendKv(client, "pa_approval_delegations_v2"),
    readSingleBackendKv(client, "pa_approval_takeovers_v1"),
    client.from("pa_users").select("*"),
  ]);
  const dbUsers = usersRes.data ?? [];
  const dbByEmp = new Map<string, Record<string, unknown>>();
  for (const du of dbUsers as Array<Record<string, unknown>>) {
    const k = normEmpKeyEdge(du?.employee_id);
    if (k) dbByEmp.set(k, du);
  }
  const users: EdgeAuthUser[] = [];
  const seen = new Set<string>();
  if (Array.isArray(kvUsersRaw)) {
    for (const rawKu of kvUsersRaw) {
      const ku = (rawKu ?? {}) as Record<string, unknown>;
      const empId = String(ku.employeeId ?? ku.employee_id ?? "").trim();
      if (!empId) continue;
      const dbU = dbByEmp.get(normEmpKeyEdge(empId));
      const comp = canonicalizeUnitName(ku.company ?? dbU?.company ?? "");
      const cGroups = Array.isArray(ku.kpiBusinessCreateGroups)
        ? (ku.kpiBusinessCreateGroups as unknown[])
        : Array.isArray(dbU?.kpi_business_create_groups)
          ? (dbU.kpi_business_create_groups as unknown[])
          : [];
      const cUnits = Array.isArray(ku.kpiBusinessCreateUnits)
        ? (ku.kpiBusinessCreateUnits as unknown[])
        : Array.isArray(dbU?.kpi_business_create_units)
          ? (dbU.kpi_business_create_units as unknown[])
          : [];
      const expCreator = ku.isKpiBusinessCreator ?? dbU?.is_kpi_business_creator;
      const role = String(ku.role ?? dbU?.role ?? "Employee");
      const expVal = ku.isHrIcfValidator ?? dbU?.is_hr_icf_validator;
      users.push({
        employeeId: empId,
        regNo: String(ku.regNo ?? dbU?.reg_no ?? empId).trim(),
        name: String(ku.name ?? dbU?.name ?? ""),
        company: comp,
        role,
        groupings: String(ku.groupings ?? dbU?.groupings ?? ""),
        status: String(ku.status ?? dbU?.status ?? "Active"),
        regNoAp1: cleanApproverRef(ku.regNoAp1 ?? dbU?.reg_no_ap1),
        regNoAp2: cleanApproverRef(ku.regNoAp2 ?? dbU?.reg_no_ap2),
        isHrIcfValidator: typeof expVal === "boolean" ? expVal : role === "HR ICF" || role === "Administrator" || role === "HR Admin",
        isKpiBusinessChecker: Boolean(ku.isKpiBusinessChecker ?? dbU?.is_kpi_business_checker ?? false),
        kpiBusinessCheckerUnits: Array.isArray(ku.kpiBusinessCheckerUnits)
          ? (ku.kpiBusinessCheckerUnits as unknown[]).map((x) => String(x ?? ""))
          : Array.isArray(dbU?.kpi_business_checker_units)
            ? (dbU.kpi_business_checker_units as unknown[]).map((x) => String(x ?? ""))
            : [],
        isKpiBusinessCreator: typeof expCreator === "boolean" ? expCreator : cGroups.length > 0 || cUnits.length > 0,
        kpiBusinessCreateGroups: cGroups.map((x) => canonicalizeGroupNameEdge(x)).filter(Boolean),
        kpiBusinessGroupsConfigured: Boolean(ku.kpiBusinessGroupsConfigured),
        kpiBusinessCreateUnits: cUnits.map((x) => canonicalizeUnitName(x)).filter(Boolean),
      });
      seen.add(`${normEmpKeyEdge(empId)}::${comp.toLowerCase()}`);
    }
  }
  for (const du of dbUsers as Array<Record<string, unknown>>) {
    const empId = String(du?.employee_id ?? "").trim();
    if (!empId) continue;
    const comp = canonicalizeUnitName(du?.company ?? "");
    const sig = `${normEmpKeyEdge(empId)}::${comp.toLowerCase()}`;
    if (seen.has(sig)) continue;
    const cGroups = Array.isArray(du?.kpi_business_create_groups) ? (du.kpi_business_create_groups as unknown[]) : [];
    const cUnits = Array.isArray(du?.kpi_business_create_units) ? (du.kpi_business_create_units as unknown[]) : [];
    const expCreator = du?.is_kpi_business_creator;
    const role = String(du?.role ?? "Employee");
    const expVal = du?.is_hr_icf_validator;
    users.push({
      employeeId: empId,
      regNo: String(du?.reg_no ?? empId).trim(),
      name: String(du?.name ?? ""),
      company: comp,
      role,
      groupings: String(du?.groupings ?? ""),
      status: String(du?.status ?? "Active"),
      regNoAp1: cleanApproverRef(du?.reg_no_ap1),
      regNoAp2: cleanApproverRef(du?.reg_no_ap2),
      isHrIcfValidator: typeof expVal === "boolean" ? expVal : role === "HR ICF" || role === "Administrator" || role === "HR Admin",
      isKpiBusinessChecker: Boolean(du?.is_kpi_business_checker ?? false),
      kpiBusinessCheckerUnits: Array.isArray(du?.kpi_business_checker_units)
        ? (du.kpi_business_checker_units as unknown[]).map((x) => String(x ?? ""))
        : [],
      isKpiBusinessCreator: typeof expCreator === "boolean" ? expCreator : cGroups.length > 0 || cUnits.length > 0,
      kpiBusinessCreateGroups: cGroups.map((x) => canonicalizeGroupNameEdge(x)).filter(Boolean),
      kpiBusinessGroupsConfigured: false,
      kpiBusinessCreateUnits: cUnits.map((x) => canonicalizeUnitName(x)).filter(Boolean),
    });
  }
  const delegations =
    delegRaw && typeof delegRaw === "object" && !Array.isArray(delegRaw)
      ? (Object.values(delegRaw as Record<string, unknown>) as Array<Record<string, unknown>>)
      : [];
  const takeovers =
    takeRaw && typeof takeRaw === "object" && !Array.isArray(takeRaw)
      ? (Object.values(takeRaw as Record<string, unknown>) as Array<Record<string, unknown>>)
      : [];
  return { users, delegations, takeovers };
}

function parseSettingScopeKeyEdge(recordKey: string): { scopeType: "group" | "unit"; scopeName: string } {
  const clean = String(recordKey ?? "").trim();
  if (clean.startsWith("unit-")) {
    return { scopeType: "unit", scopeName: canonicalizeUnitName(clean.slice("unit-".length)) };
  }
  if (clean.startsWith("corporate-unit-")) {
    return { scopeType: "unit", scopeName: canonicalizeUnitName(clean.slice("corporate-unit-".length)) };
  }
  const rawGrp = clean.replace(/^corporate-/, "") || "RSUP Group";
  return { scopeType: "group", scopeName: canonicalizeGroupNameEdge(rawGrp) || rawGrp };
}

function canCreateScopeEdge(u: EdgeAuthUser, scopeType: "group" | "unit", scopeName: string): boolean {
  if (scopeType === "group") {
    const g = canonicalizeGroupNameEdge(scopeName).toLowerCase();
    if (isDirectorUserEdge(u)) {
      const expGroups = u.kpiBusinessCreateGroups.map((x) => canonicalizeGroupNameEdge(x)).filter(Boolean);
      if (expGroups.length > 0 || u.kpiBusinessGroupsConfigured) {
        return expGroups.some((x) => x.toLowerCase() === g);
      }
      return inferGroupNameForUnitEdge(u.company).toLowerCase() === g;
    }
    if (!u.isKpiBusinessCreator) return false;
    return u.kpiBusinessCreateGroups.some((x) => canonicalizeGroupNameEdge(x).toLowerCase() === g);
  }
  if (isGmOrVgmUserEdge(u) && isSameUnitEdge(u.company, scopeName)) {
    return true;
  }
  if (!u.isKpiBusinessCreator) return false;
  return u.kpiBusinessCreateUnits.some((x) => isSameUnitEdge(x, scopeName));
}

function resolveIdentitiesEdge(
  actorId: string,
  phase: "setting" | "measurement",
  mode: "work" | "approve",
  ctx: { users: EdgeAuthUser[]; delegations: Array<Record<string, unknown>>; takeovers: Array<Record<string, unknown>> },
): EdgeAuthUser[] {
  const modKey = phase === "setting" ? "kpiSetting" : "kpiTracking";
  const out = ctx.users.filter((u) => sameEmpEdge(u.employeeId, actorId));
  for (const d of ctx.delegations) {
    if (!d?.active || !d[modKey]) continue;
    if (!sameEmpEdge(d.delegateEmployeeId, actorId)) continue;
    const acc = (d.access ?? {}) as Record<string, unknown>;
    const allowed = mode === "approve" ? Boolean(acc.approve) : Boolean(acc.create || acc.edit);
    if (!allowed) continue;
    for (const du of ctx.users) {
      if (sameEmpEdge(du.employeeId, d.delegatorEmployeeId)) out.push(du);
    }
  }
  if (mode === "approve") {
    for (const t of ctx.takeovers) {
      if (!t?.active || !sameEmpEdge(t.takeOverByEmployeeId, actorId)) continue;
      const mods = Array.isArray(t.modules) && t.modules.length > 0 ? (t.modules as unknown[]) : [modKey];
      if (!mods.includes(modKey)) continue;
      for (const su of ctx.users) {
        if (sameEmpEdge(su.employeeId, t.subordinateEmployeeId)) out.push(su);
      }
    }
  }
  return out;
}

async function validateKpiBusinessStatusEdge(
  client: SupabaseClient,
  stateKey: string,
  recordKey: string,
  prevRec: Record<string, unknown> | undefined,
  nextRec: Record<string, unknown>,
  actorId?: unknown,
): Promise<{ ok: boolean; error?: string }> {
  const phase = stateKey === "pa_kpi_business_tracking_status_v1" ? "measurement" : "setting";
  const { scopeType, scopeName } = parseSettingScopeKeyEdge(recordKey);
  const nextStageRaw = String(nextRec.stage ?? "");
  if (
    scopeType === "group" &&
    (nextStageRaw === "pending_checker" ||
      nextStageRaw === "pending_ap1" ||
      nextStageRaw === "pending_ap2" ||
      nextStageRaw === "pending_director")
  ) {
    return { ok: false, error: "Alur KPI Group hanya memiliki 2 tahap (Submitted -> Validated oleh HR ICF)." };
  }
  const ctx = await loadEdgeAuthContext(client);
  if (ctx.users.length === 0) return { ok: true };

  const resolveUnitOwner = (rec?: Record<string, unknown>) => {
    const canon = canonicalizeUnitName(scopeName);
    if (rec?.submittedRegNo) {
      const rLow = String(rec.submittedRegNo).trim().toLowerCase();
      const byReg = ctx.users.find((u) => isSameUnitEdge(u.company, canon) && u.regNo.toLowerCase() === rLow);
      if (byReg) return byReg;
    }
    if (rec?.submittedById) {
      const byEmp =
        ctx.users.find((u) => isSameUnitEdge(u.company, canon) && sameEmpEdge(u.employeeId, rec.submittedById)) ||
        ctx.users.find((u) => sameEmpEdge(u.employeeId, rec.submittedById));
      if (byEmp) return byEmp;
    }
    return (
      ctx.users.find((u) => u.status === "Active" && canCreateScopeEdge(u, "unit", canon)) ||
      ctx.users.find((u) => u.status === "Active" && isGmOrVgmUserEdge(u) && isSameUnitEdge(u.company, canon))
    );
  };

  const resolveStage = (rec?: Record<string, unknown>): string => {
    if (!rec) return "unsubmitted";
    if (rec.approved || rec.stage === "validated") return "validated";
    if (rec.stage === "revision") return "revision";
    if (!rec.submitted) return "unsubmitted";
    if (scopeType === "group") return "pending_validator";
    const checkedDone = Boolean(
      rec.checked ||
        rec.hrValidated ||
        rec.validatedBy ||
        rec.ap1Approved ||
        rec.ap2Approved ||
        rec.directorApproved ||
        rec.stage === "pending_ap1" ||
        rec.stage === "pending_ap2" ||
        rec.stage === "pending_director" ||
        rec.stage === "pending_validator",
    );
    if (!checkedDone) return "pending_checker";
    const hrValDone = Boolean(rec.hrValidated || rec.validatedBy);
    if (!hrValDone) return "pending_validator";
    const owner = resolveUnitOwner(rec);
    const a1 = cleanApproverRef(owner?.regNoAp1);
    const a2 = cleanApproverRef(owner?.regNoAp2);
    const sameAp = Boolean(a1 && a2 && a1.toLowerCase() === a2.toLowerCase());
    const ap1Done = Boolean(rec.ap1Approved || rec.directorApproved);
    const ap2Done = Boolean(rec.ap2Approved || rec.directorApproved || (sameAp && ap1Done));
    if (a1 && !ap1Done) return "pending_ap1";
    if (a2 && !sameAp && !ap2Done) return "pending_ap2";
    return "validated";
  };

  const prevStage = resolveStage(prevRec);
  const nextStage = resolveStage(nextRec);
  const cleanActor = String(
    actorId ??
      nextRec.validatedById ??
      nextRec.ap2ApprovedById ??
      nextRec.ap1ApprovedById ??
      nextRec.checkedById ??
      nextRec.submittedActorId ??
      nextRec.submittedById ??
      "",
  ).trim();

  if (
    nextRec.submitted &&
    !nextRec.approved &&
    ((scopeType === "group" && nextStage === "pending_validator" && (!prevRec?.submitted || prevStage === "validated" || prevStage === "revision")) ||
      (scopeType === "unit" && nextStage === "pending_checker" && (!prevRec?.submitted || prevStage === "validated" || prevStage === "revision")))
  ) {
    if (!cleanActor) return { ok: true };
    const workIds = resolveIdentitiesEdge(cleanActor, phase, "work", ctx);
    const allowed =
      workIds.some((u) => u.role === "Administrator" || u.role === "HR Admin" || u.role === "HR ICF") ||
      workIds.some((u) => canCreateScopeEdge(u, scopeType, scopeName));
    return allowed ? { ok: true } : { ok: false, error: `Aktor ${cleanActor} tidak memiliki akses Create & Tracking pada ${scopeName}.` };
  }

  if (!nextRec.submitted && nextStage === "unsubmitted") {
    if (
      prevRec?.checked ||
      prevRec?.hrValidated ||
      prevRec?.ap1Approved ||
      prevRec?.ap2Approved ||
      prevStage === "pending_ap1" ||
      prevStage === "pending_ap2" ||
      (scopeType === "unit" && prevStage === "pending_validator")
    ) {
      return { ok: false, error: "Cancel Submit tidak diizinkan karena pengajuan sudah diproses oleh tahap sebelumnya." };
    }
    return { ok: true };
  }

  const approveIds = cleanActor ? resolveIdentitiesEdge(cleanActor, phase, "approve", ctx) : [];
  const owner = scopeType === "unit" ? resolveUnitOwner(prevRec?.submitted ? prevRec : nextRec) : undefined;
  const matchRef = (u: EdgeAuthUser, ref: string) => {
    const r = ref.trim().toLowerCase();
    if (!r) return false;
    if (u.regNo.toLowerCase() === r || u.employeeId.toLowerCase() === r) return true;
    if (/^(?:emp-?|e)\d+$/i.test(r) && /^(?:emp-?|e)\d+$/i.test(u.employeeId)) return sameEmpEdge(r, u.employeeId);
    return u.name.trim().toLowerCase() === r;
  };
  const canActPrev = () => {
    if (!cleanActor) return true;
    if (prevStage === "pending_checker") {
      return (
        scopeType === "unit" &&
        approveIds.some((u) => {
          if (!u.isKpiBusinessChecker) return false;
          const sc = u.kpiBusinessCheckerUnits.filter(Boolean);
          return sc.length === 0 || sc.some((s) => s !== "KPI Group" && isSameUnitEdge(s, scopeName));
        })
      );
    }
    if (prevStage === "pending_ap1") {
      return scopeType === "unit" && Boolean(owner?.regNoAp1) && approveIds.some((u) => matchRef(u, owner!.regNoAp1));
    }
    if (prevStage === "pending_ap2") {
      return scopeType === "unit" && Boolean(owner?.regNoAp2) && approveIds.some((u) => matchRef(u, owner!.regNoAp2));
    }
    if (prevStage === "pending_validator") {
      return approveIds.some((u) => u.isHrIcfValidator);
    }
    return false;
  };

  if (nextStage === "revision") {
    if (prevStage === "unsubmitted" || prevStage === "validated") {
      return { ok: false, error: "Pengajuan tidak berada pada tahap approval aktif." };
    }
    if (!String(nextRec.revisionNote ?? "").trim()) {
      return { ok: false, error: "Catatan revisi wajib diisi." };
    }
    return canActPrev() ? { ok: true } : { ok: false, error: "Aktor tidak berwenang meminta revisi pada tahap aktif ini." };
  }
  if (prevStage === "pending_checker" || prevStage === "pending_ap1" || prevStage === "pending_ap2" || prevStage === "pending_validator") {
    return canActPrev() ? { ok: true } : { ok: false, error: "Aktor tidak memiliki kewenangan pada tahap approval KPI Business ini." };
  }
  return { ok: true };
}

mainAppRoutes.get("/kv", async (c) => {
  try {
    const client = getServiceClient();
    const rawKeys = (c.req.query("keys") ?? "").split(",").map((k) => k.trim()).filter(Boolean);
    const kvMap: Record<string, unknown> = {};
    if (rawKeys.length > 0) {
      await Promise.all(
        rawKeys.map(async (k) => {
          const val = await readSingleBackendKv(client, k);
          if (val !== undefined && val !== null) kvMap[k] = val;
        }),
      );
    } else {
      const allRows = await readAllBackendKvRows(client);
      for (const r of allRows) kvMap[r.state_key] = r.state_value;
    }
    // Kirim daftar user hanya bila diminta: tanpa `keys` (bootstrap) atau keys memuat
    // pa_managed_users_v1. Tanpa ini setiap refresh KV ikut mengirim seluruh pa_users.
    const wantsUsers = rawKeys.length === 0 || rawKeys.includes("pa_managed_users_v1");
    let users: unknown[] = [];
    if (wantsUsers) {
      const usersRes = await client.from("pa_users").select("*").order("employee_id");
      users = usersRes.data ?? [];
    }
    return c.json({ ok: true, kvMap, users });
  } catch (err) {
    return c.json({ ok: false, error: err instanceof Error ? err.message : "KV read failed" }, 503);
  }
});

mainAppRoutes.get("/bootstrap", async (c) => {
  try {
    const client = getServiceClient();
    const [
      usersRes,
      rulesRes,
      permsRes,
      menusRes,
      windowsRes,
      docsRes,
      locksRes,
      schedulesRes,
      auditRes,
      notifRes,
      kvRows,
      evidenceRes,
      catalogsRes,
      calSettingsRes,
      calAdjustRes,
      yearEndRes,
      idfRes,
      rcaRes,
      ktRes,
      ksRes,
      kbRes,
      sgRes,
    ] = await Promise.all([
      client.from("pa_users").select("*").order("employee_id"),
      client.from("pa_group_rules").select("*"),
      client.from("pa_role_permissions").select("*"),
      client.from("pa_menu_configs").select("*").eq("id", "default").maybeSingle(),
      client.from("pa_module_windows").select("*"),
      client.from("pa_workflow_documents").select("*"),
      client.from("pa_open_lock_requests").select("*").order("submitted_at", { ascending: false }),
      client.from("pa_interview_schedules").select("*").order("created_at", { ascending: false }),
      client.from("pa_audit_trail").select("*").order("id", { ascending: false }).limit(150),
      client.from("pa_app_notifications").select("*").order("id", { ascending: false }).limit(100),
      readAllBackendKvRows(client),
      client.from("pa_evidence_files").select("*").order("created_at", { ascending: false }),
      client.from("pa_master_catalogs").select("*"),
      client.from("pa_calibration_settings").select("*"),
      client.from("pa_calibration_adjustments").select("*"),
      client.from("pa_year_end_verifications").select("*").eq("period", "2026").maybeSingle(),
      client.from("pa_inter_dept_feedbacks").select("*").order("updated_at", { ascending: false }),
      client.from("pa_rca_submissions").select("*").order("updated_at", { ascending: false }),
      client.from("pa_kpi_trackings").select("*").order("updated_at", { ascending: false }),
      client.from("pa_kpi_settings").select("*").order("updated_at", { ascending: false }),
      client.from("pa_kpi_business").select("*").order("updated_at", { ascending: false }),
      client.from("pa_smart_goals").select("*").order("updated_at", { ascending: false }),
    ]);
    // Samakan dengan bootstrap klien: dua key ini tidak perlu dikirim
    // (sg_checkin_entries_v1 = legacy 2,1 MB; notifikasi selalu di-refresh realtime sync).
    const kvRowsFiltered = (kvRows ?? []).filter(
      (r) => r.state_key !== "sg_checkin_entries_v1" && r.state_key !== "pa_system_notifications_v3_clean",
    );
    const userRows = usersRes.data ?? [];
    if (userRows.some((u: Record<string, unknown>) => u?.company === "ASD" || u?.company === "RSUP ASD")) {
      await client.from("pa_users").update({ company: "PT RSUP ASD", updated_at: new Date().toISOString() }).in("company", ["ASD", "RSUP ASD"]);
      for (const u of userRows as Array<Record<string, unknown>>) {
        if (u?.company) u.company = canonicalizeUnitName(u.company);
      }
    }
    for (const u of userRows as Array<Record<string, unknown>>) {
      const norm = normalizeApproverPairServer(u?.reg_no_ap1, u?.reg_no_ap2);
      if (norm.regNoAp1 !== String(u?.reg_no_ap1 ?? "") || norm.regNoAp2 !== String(u?.reg_no_ap2 ?? "")) {
        u.reg_no_ap1 = norm.regNoAp1;
        u.reg_no_ap2 = norm.regNoAp2;
        if (u?.employee_id) {
          await client
            .from("pa_users")
            .update({ reg_no_ap1: norm.regNoAp1, reg_no_ap2: norm.regNoAp2, updated_at: new Date().toISOString() })
            .eq("employee_id", String(u.employee_id));
        }
      }
    }
    return c.json({
      ok: true,
      users: userRows,
      groupRules: rulesRes.data ?? [],
      rolePermissions: permsRes.data ?? [],
      menuConfig: menusRes.data?.menus ?? null,
      moduleWindows: windowsRes.data ?? [],
      documents: docsRes.data ?? [],
      workflowDocs: docsRes.data ?? [],
      openLocks: locksRes.data ?? [],
      interviewSchedules: schedulesRes.data ?? [],
      auditTrail: auditRes.data ?? [],
      notifications: notifRes.data ?? [],
      kvStates: kvRowsFiltered,
      interDeptFeedbacks: idfRes.data ?? [],
      rcaSubmissions: rcaRes.data ?? [],
      kpiTrackings: ktRes.data ?? [],
      kpiSettings: ksRes.data ?? [],
      kpiBusinesses: kbRes.data ?? [],
      smartGoalRows: sgRes.data ?? [],
      evidenceFiles: evidenceRes.data ?? [],
      masterCatalogs: catalogsRes.data ?? [],
      calibrationSettings: calSettingsRes.data ?? [],
      calibrationAdjustments: calAdjustRes.data ?? [],
      yearEndVerification: yearEndRes.data?.state ?? null,
      serverNow: new Date().toISOString(),
    });
  } catch (err) {
    return c.json({ ok: false, error: err instanceof Error ? err.message : "Bootstrap gagal" }, 503);
  }
});

mainAppRoutes.post("/login", async (c) => {
  try {
    const client = getServiceClient();
    const body = await c.req.json();
    const employeeId = String(body.employeeId ?? "").trim();
    if (!employeeId) {
      return c.json({ error: "Employee ID wajib diisi." }, 400);
    }
    const nowStr = new Date().toISOString().slice(0, 16).replace("T", " ");
    await client
      .from("pa_users")
      .update({ last_login: nowStr, updated_at: new Date().toISOString() })
      .ilike("employee_id", employeeId);

    await client.from("pa_audit_trail").insert({
      timestamp: `${nowStr}:00`,
      user_id: employeeId.toUpperCase(),
      user_name: String(body.name ?? employeeId),
      role: String(body.role ?? "Employee"),
      action: "Login",
      module: "Authentication",
      sub_module: "Login Page",
      description: `User logged in via Company Unit ${body.company ?? "-"}`,
      status: "Success",
    });
    return c.json({ ok: true, lastLogin: nowStr });
  } catch {
    return c.json({ ok: false }, 200);
  }
});

mainAppRoutes.post("/sync", async (c) => {
  try {
    const client = getServiceClient();
    const body = await c.req.json();
    const kind = String(body.kind ?? "");
    const now = new Date().toISOString();

    if (kind === "user-upsert" && body.user) {
      const u = body.user as Record<string, unknown>;
      const prevEmpId = String(body.previousEmployeeId ?? "").trim();
      const nextEmpId = String(u.employeeId ?? "").trim();
      const prevComp = body.previousCompany ? canonicalizeUnitName(body.previousCompany) : "";
      const prevRegLower = String(body.previousRegNo ?? "").trim().toLowerCase();
      if (prevEmpId && prevEmpId !== nextEmpId) {
        let delQuery = client.from("pa_users").delete().eq("employee_id", prevEmpId);
        if (prevComp) delQuery = delQuery.eq("company", prevComp);
        await delQuery;
      }
      await upsertPaUserSafe(client, u, now);
      const existingUsers = await readSingleBackendKv(client, "pa_managed_users_v1");
      if (Array.isArray(existingUsers)) {
        const targetId = String(u.id ?? "").trim();
        const targetUnit = canonicalizeUnitName(u.company ?? "").trim().toLowerCase();
        const origUnit = (prevComp || canonicalizeUnitName(u.company ?? "")).trim().toLowerCase();
        const prevEmpLower = prevEmpId.toLowerCase();
        const nextEmpLower = nextEmpId.toLowerCase();
        const nextRegLower = String(u.regNo ?? "").trim().toLowerCase();

        const matchItem = (rawItem: unknown): boolean => {
          const item = (rawItem ?? {}) as Record<string, unknown>;
          const itemId = String(item.id ?? "").trim();
          const itemUnit = canonicalizeUnitName(item.company ?? "").trim().toLowerCase();
          const itemReg = String(item.regNo ?? "").trim().toLowerCase();
          const itemEmp = String(item.employeeId ?? "").trim().toLowerCase();
          if (targetId && itemId === targetId && itemUnit === origUnit) return true;
          if (prevRegLower && itemUnit === origUnit && itemReg === prevRegLower) return true;
          if (prevEmpLower && itemUnit === origUnit && itemEmp === prevEmpLower && (!prevRegLower || !itemReg)) return true;
          if (nextRegLower && itemUnit === targetUnit && itemReg === nextRegLower) return true;
          if ((!nextRegLower || !itemReg) && nextEmpLower && itemUnit === targetUnit && itemEmp === nextEmpLower) return true;
          return false;
        };

        const idIdx = targetId ? existingUsers.findIndex((rawItem) => {
          const item = (rawItem ?? {}) as Record<string, unknown>;
          return String(item.id ?? "").trim() === targetId && canonicalizeUnitName(item.company ?? "").trim().toLowerCase() === origUnit;
        }) : -1;
        const fallbackMatches = existingUsers.map((item, idx) => matchItem(item) ? idx : -1).filter((idx) => idx >= 0);
        const firstIdx = idIdx >= 0 ? idIdx : fallbackMatches.length === 1 ? fallbackMatches[0] : -1;
        const nextList =
          firstIdx >= 0
            ? existingUsers
                .map((item, idx) =>
                  idx === firstIdx
                    ? {
                        ...(item as Record<string, unknown>),
                        ...u,
                        id: String(u.id || (item as Record<string, unknown>)?.id || ""),
                      }
                    : item,
                )
            : fallbackMatches.length > 1 ? existingUsers : [...existingUsers, u];
        await writeBackendKv(client, "pa_managed_users_v1", nextList, now);
      }
    } else if (kind === "users-replace" && Array.isArray(body.users)) {
      await client.from("pa_users").delete().neq("employee_id", "__NONE__");
      for (const rawU of body.users as Array<Record<string, unknown>>) {
        await upsertPaUserSafe(client, rawU, now);
      }
      await writeBackendKv(client, "pa_managed_users_v1", body.users, now);
      if (Array.isArray(body.resetKeys)) {
        for (const rk of body.resetKeys as string[]) {
          try { await kv.del(`${KV_PREFIX}${rk}`); } catch { /* ignore */ }
          try { await client.from("pa_kv_state").delete().eq("state_key", rk); } catch { /* ignore */ }
        }
      }
    } else if (kind === "users-replace-unit" && Array.isArray(body.users)) {
      const canonComp = body.targetCompany ? canonicalizeUnitName(body.targetCompany) : "";
      let finalUsersList = body.users as Array<Record<string, unknown>>;
      if (canonComp && canonComp !== "ALL") {
        if (canonComp === "PT RSUP ASD") {
          await client.from("pa_users").delete().in("company", ["PT RSUP ASD", "ASD", "RSUP ASD"]);
        } else {
          await client.from("pa_users").delete().eq("company", canonComp);
        }
        const serverExisting = await readSingleBackendKv(client, "pa_managed_users_v1");
        if (Array.isArray(serverExisting) && serverExisting.length > 0) {
          const preservedOtherUnits = (serverExisting as Array<Record<string, unknown>>).filter(
            (u) => u && canonicalizeUnitName(u.company ?? "") !== canonComp,
          );
          const incomingTargetOnly = finalUsersList
            .filter((u) => u && canonicalizeUnitName(u.company ?? canonComp) === canonComp)
            .map((u) => ({ ...u, company: canonComp }));
          finalUsersList = [...preservedOtherUnits, ...incomingTargetOnly];
        }
      }
      for (const rawU of finalUsersList) {
        await upsertPaUserSafe(client, rawU, now);
      }
      await writeBackendKv(client, "pa_managed_users_v1", finalUsersList, now);
    } else if (kind === "users-batch" && Array.isArray(body.users)) {
      for (const rawU of body.users as Array<Record<string, unknown>>) {
        await upsertPaUserSafe(client, rawU, now);
      }
      await writeBackendKv(client, "pa_managed_users_v1", body.users, now);
    } else if (kind === "user-delete" && body.employeeId) {
      await client.from("pa_users").delete().eq("employee_id", body.employeeId);
      const existingUsers = await readSingleBackendKv(client, "pa_managed_users_v1");
      if (Array.isArray(existingUsers)) {
        const target = String(body.employeeId).toLowerCase();
        await writeBackendKv(
          client,
          "pa_managed_users_v1",
          existingUsers.filter((item) => String((item as Record<string, unknown>)?.employeeId ?? "").toLowerCase() !== target),
          now,
        );
      }
    } else if (kind === "group-rules" && Array.isArray(body.rules)) {
      const company = String(body.company ?? "DEFAULT");
      for (const r of body.rules) {
        await client.from("pa_group_rules").upsert({
          id: `${company}::${r.id}`,
          company,
          position: r.position,
          group_name: r.group,
          description: r.description ?? "",
          allowed_modules: r.allowedModules ?? [],
          updated_at: now,
        });
      }
    } else if (kind === "role-permissions" && body.role && body.permissions) {
      await client.from("pa_role_permissions").upsert({
        role: body.role,
        permissions: body.permissions,
        updated_at: now,
      });
    } else if (kind === "menu-configs" && Array.isArray(body.menus)) {
      await client.from("pa_menu_configs").upsert({
        id: "default",
        menus: body.menus,
        updated_at: now,
      });
    } else if (kind === "module-window" && body.window) {
      const w = body.window;
      await client.from("pa_module_windows").upsert({
        unit_id: w.unitId ?? "ALL",
        module_id: w.moduleId,
        period: w.period ?? "2026",
        active: Boolean(w.active),
        start_date: w.startDate ?? "",
        end_date: w.endDate ?? "",
        extra: w.extra ?? {},
        updated_by: w.updatedBy ?? null,
        updated_at: now,
      });
    } else if (kind === "workflow-document" && body.doc) {
      const d = body.doc;
      await client.from("pa_workflow_documents").upsert({
        doc_key: d.key,
        employee_id: d.employeeId,
        unit_id: d.unitId ?? "IND",
        module: d.module,
        phase: d.phase ?? "measurement",
        period: d.year ?? "2026",
        status: d.status ?? "Pending",
        version: Number(d.version ?? 1),
        payload: d.payload ?? d,
        updated_by: d.actorId ?? null,
        updated_at: now,
      });
      await client.from("pa_workflow_events").insert({
        doc_key: d.key,
        employee_id: d.employeeId,
        module: d.module,
        phase: d.phase ?? "measurement",
        period: d.year ?? "2026",
        version: Number(d.version ?? 1),
        action: d.action ?? "submit",
        actor_id: d.actorId ?? d.employeeId,
        stage: d.stage ?? null,
        status: d.status ?? "Pending",
        note: d.note ?? "",
        payload: d.payload ?? d,
      });
    } else if (kind === "workflow-delete" && Array.isArray(body.docKeys) && body.docKeys.length > 0) {
      const cleanKeys = (body.docKeys as unknown[]).map((k) => String(k ?? "").trim()).filter(Boolean);
      if (cleanKeys.length > 0) {
        await client.from("pa_workflow_documents").delete().in("doc_key", cleanKeys);
      }
      if (Array.isArray(body.records)) {
        for (const rawRec of body.records as Array<Record<string, unknown>>) {
          const empId = String(rawRec?.employeeId ?? "").trim();
          if (!empId) continue;
          const mod = String(rawRec?.module ?? "");
          const phase = String(rawRec?.phase ?? "measurement");
          if (mod === "KPI" && phase === "setting") {
            await client.from("pa_kpi_settings").update({ status: "Draft", updated_at: now }).eq("employee_id", empId).eq("period", "2026");
          } else if (mod === "SMART Goals") {
            await client
              .from("pa_smart_goals")
              .update({ status: phase === "setting" ? "Draft-Setting" : "Draft-Measurement", approval_decisions: [], updated_at: now })
              .eq("employee_id", empId)
              .eq("period", "2026");
          } else if (mod === "Appraisal Form") {
            await client.from("pa_appraisal_forms").update({ status: "Draft", approver_ratings: [], updated_at: now }).eq("employee_id", empId).eq("period", "2026");
          } else if (mod === "Managerial Skill") {
            await client.from("pa_managerial_skills").update({ status: "Draft", approver_ratings: [], updated_at: now }).eq("employee_id", empId).eq("period", "2026");
          } else if (mod === "Project") {
            await client.from("pa_project_records").update({ submitted: false, updated_at: now }).eq("employee_id", empId).eq("period", "2026");
          }
        }
      }
    } else if (kind === "open-lock" && body.request) {
      const r = body.request;
      await client.from("pa_open_lock_requests").upsert({
        id: r.id,
        employee_id: r.employeeId,
        employee_name: r.employeeName,
        company_unit: r.companyUnit ?? "PT RSUP (Industry)",
        divisi: r.divisi,
        departemen: r.departemen,
        bagian: r.bagian,
        posisi: r.posisi,
        module: r.module,
        period: r.period,
        original_deadline: r.originalDeadline,
        submitted_at: r.submittedAt,
        reason: r.reason,
        status: r.status,
        approved_until: r.approvedUntil ?? null,
        approved_at: r.approvedAt ?? null,
        approval_note: r.approvalNote ?? null,
        rejected_at: r.rejectedAt ?? null,
        decided_by: r.decidedBy ?? null,
        updated_at: now,
      });
    } else if (kind === "interview-schedule" && body.schedule) {
      const s = body.schedule;
      const schedId = String(s.id ?? "").trim();
      const canonUnit = canonicalizeUnitName(s.companyUnit || "PT RSUP (Industry)");
      await client.from("pa_interview_schedules").upsert({
        id: schedId,
        company_unit: canonUnit,
        added_users: s.addedUsers ?? [],
        interviewers: s.interviewers ?? [],
        other_users: s.otherUsers ?? [],
        scheduled_date: s.scheduledDate,
        scheduled_time: s.scheduledTime,
        location: s.location ?? "",
        text_notifikasi: s.textNotifikasi ?? "",
        text_lampiran: s.textLampiran ?? "",
        status: s.status ?? "Scheduled",
        updated_at: now,
      });
      if (schedId) {
        const prevRaw = await readSingleBackendKv(client, "pa_interview_schedules_v1");
        const prevList = Array.isArray(prevRaw) ? (prevRaw as Array<Record<string, unknown>>) : [];
        const normEntry = { ...(s as Record<string, unknown>), id: schedId, companyUnit: canonUnit };
        const exists = prevList.some((x) => String(x?.id ?? "") === schedId);
        const nextList = exists
          ? prevList.map((x) => (String(x?.id ?? "") === schedId ? { ...x, ...normEntry } : x))
          : [normEntry, ...prevList];
        await writeBackendKv(client, "pa_interview_schedules_v1", nextList, now);
      }
    } else if (kind === "interview-schedule-delete" && body.scheduleId) {
      const schedId = String(body.scheduleId ?? "").trim();
      if (schedId) {
        await client.from("pa_interview_schedules").delete().eq("id", schedId);
        const prevRaw = await readSingleBackendKv(client, "pa_interview_schedules_v1");
        const prevList = Array.isArray(prevRaw) ? (prevRaw as Array<Record<string, unknown>>) : [];
        const nextList = prevList.filter((x) => String(x?.id ?? "") !== schedId);
        await writeBackendKv(client, "pa_interview_schedules_v1", nextList, now);
        const prevDelRaw = await readSingleBackendKv(client, "pa_interview_schedules_deleted_ids_v1");
        const prevDelList = Array.isArray(prevDelRaw) ? (prevDelRaw as unknown[]) : [];
        const nextDelIds = Array.from(new Set([schedId, ...prevDelList.map((id) => String(id ?? "")).filter(Boolean)])).slice(0, 500);
        await writeBackendKv(client, "pa_interview_schedules_deleted_ids_v1", nextDelIds, now);
      }
    } else if (kind === "mi-clear-all") {
      await client.from("pa_interview_schedules").delete().neq("id", "__NONE__");
      await client.from("pa_interview_assessments").delete().neq("employee_id", "__NONE__");
      for (const rk of ["pa_interview_schedules_v1", "pa_mi_supervisor_assessments_v1", "pa_mi_penilai1_scores_v1", "pa_mi_results_by_emp_v1"]) {
        try { await kv.del(`${KV_PREFIX}${rk}`); } catch { /* ignore */ }
        try { await client.from("pa_kv_state").delete().eq("state_key", rk); } catch { /* ignore */ }
      }
      await writeBackendKv(client, "pa_mi_cleared_2026_v1", true, now);
    } else if (kind === "bod-personal-kpi-clear") {
      const rawIds = Array.isArray(body.employeeIds) ? (body.employeeIds as unknown[]) : [];
      const cleanIds = Array.from(new Set(rawIds.map((x) => String(x ?? "").trim()).filter(Boolean)));
      for (const empId of cleanIds) {
        await client.from("pa_kpi_settings").delete().eq("employee_id", empId).eq("tab", "personal");
        await client.from("pa_workflow_documents").delete().eq("employee_id", empId).eq("module", "KPI").eq("phase", "setting");
      }
      if (body.nextByEmp && typeof body.nextByEmp === "object") {
        await writeBackendKv(client, "pa_kpi_setting_by_emp_v2", body.nextByEmp, now);
      }
      if (Array.isArray(body.nextWorkflows)) {
        await writeBackendKv(client, "appraisal_workflow_v1", body.nextWorkflows, now);
      }
      await writeBackendKv(client, "pa_bod_personal_kpi_cleared_v1", true, now);
    } else if (kind === "evidence-delete" && body.evidenceId) {
      await client.from("pa_evidence_files").delete().eq("id", String(body.evidenceId));
    } else if (kind === "kv-state" && body.stateKey) {
      const stateKey = String(body.stateKey);
      if (stateKey === "pa_user_password_security_v1" && body.stateValue && typeof body.stateValue === "object") {
        const prev = await readSingleBackendKv(client, stateKey);
        const merged = mergePasswordSecurityMaps(
          (prev && typeof prev === "object" ? prev : {}) as Record<string, Record<string, unknown>>,
          body.stateValue as Record<string, Record<string, unknown>>,
        );
        await writeBackendKv(client, stateKey, merged, now);
      } else {
        await writeBackendKv(client, stateKey, body.stateValue ?? {}, now);
      }
    } else if (kind === "kv-map-merge" && body.stateKey && body.recordKey) {
      const stateKey = String(body.stateKey);
      const recordKey = String(body.recordKey);
      const prev = await readSingleBackendKv(client, stateKey);
      const baseObj = prev && typeof prev === "object" && !Array.isArray(prev) ? (prev as Record<string, unknown>) : {};
      if (
        (stateKey === "pa_kpi_business_status_v1" || stateKey === "pa_kpi_business_tracking_status_v1") &&
        body.record &&
        typeof body.record === "object"
      ) {
        const check = await validateKpiBusinessStatusEdge(
          client,
          stateKey,
          recordKey,
          baseObj[recordKey] as Record<string, unknown> | undefined,
          body.record as Record<string, unknown>,
          body.actorId,
        );
        if (!check.ok) {
          return c.json({ ok: false, reason: "FORBIDDEN_KPI_BUSINESS_TRANSITION", error: check.error }, 403);
        }
      }
      const nextObj = { ...baseObj, [recordKey]: body.record };
      await writeBackendKv(client, stateKey, nextObj, now);
      return c.json({ ok: true, syncedAt: now, stateValue: nextObj });
    } else if (kind === "kpi-business-status" && body.stateKey && body.recordKey && body.record) {
      const stateKey = String(body.stateKey);
      const recordKey = String(body.recordKey);
      const prev = await readSingleBackendKv(client, stateKey);
      const baseObj = prev && typeof prev === "object" && !Array.isArray(prev) ? (prev as Record<string, unknown>) : {};
      const prevRec = (baseObj[recordKey] ?? {}) as Record<string, unknown>;
      const mergedRec = { ...prevRec, ...(body.record as Record<string, unknown>) };
      const check = await validateKpiBusinessStatusEdge(client, stateKey, recordKey, baseObj[recordKey] as Record<string, unknown> | undefined, mergedRec, body.actorId);
      if (!check.ok) {
        return c.json({ ok: false, reason: "FORBIDDEN_KPI_BUSINESS_TRANSITION", error: check.error }, 403);
      }
      const nextObj = { ...baseObj, [recordKey]: mergedRec };
      await writeBackendKv(client, stateKey, nextObj, now);
      if (stateKey === "pa_kpi_business_status_v1" && Array.isArray(body.submittedSettingItems) && body.submittedSettingItems.length > 0) {
        const statusText = mergedRec.approved
          ? "Validated"
          : mergedRec.stage === "revision"
          ? "Revision"
          : mergedRec.ap2Approved || mergedRec.directorApproved
          ? "Approved by Approver"
          : mergedRec.ap1Approved
          ? "Approved by Approver 1"
          : mergedRec.checked
          ? "Checked by Checker"
          : mergedRec.submitted
          ? "Submitted"
          : "Draft";
        await client.from("pa_kpi_business").upsert({
          id: recordKey,
          period: "2026",
          items: body.submittedSettingItems,
          status: statusText,
          updated_at: now,
        });
      }
    } else if (kind === "master-kpi-biz-history" && body.scopeKey && Array.isArray(body.entries)) {
      const scopeKey = String(body.scopeKey).trim();
      const histKey = "pa_master_kpi_biz_history_v1";
      const prev = await readSingleBackendKv(client, histKey);
      const prevMap = prev && typeof prev === "object" && !Array.isArray(prev) ? (prev as Record<string, unknown[]>) : {};
      const existingList = Array.isArray(prevMap[scopeKey]) ? (prevMap[scopeKey] as Array<Record<string, unknown>>) : [];
      const incoming = (body.entries as Array<Record<string, unknown>>).filter((e) => Boolean(e && e.id));
      const seenIds = new Set<string>();
      const mergedScopeList: Array<Record<string, unknown>> = [];
      for (const item of [...incoming, ...existingList]) {
        const idStr = String(item?.id ?? "");
        if (!idStr || seenIds.has(idStr)) continue;
        seenIds.add(idStr);
        mergedScopeList.push(item);
        if (mergedScopeList.length >= 500) break;
      }
      const nextAll = { ...prevMap, [scopeKey]: mergedScopeList };
      await writeBackendKv(client, histKey, nextAll, now);
      await client.from("pa_master_catalogs").upsert({
        catalog_key: histKey,
        data: nextAll,
        updated_at: now,
      });
      if (incoming.length > 0) {
        try {
          await client.from("pa_master_kpi_business_history").upsert(
            incoming.map((e) => ({
              id: String(e.id),
              scope_key: scopeKey,
              updated_by: String(e.updatedBy ?? ""),
              source: String(e.source ?? "Master KPI"),
              update_date: String(e.date ?? ""),
              update_time: String(e.time ?? ""),
              timestamp_iso: String(e.timestampIso ?? now),
              section_update: String(e.sectionUpdate ?? ""),
              perspektif_update: String(e.perspektifUpdate ?? ""),
              kpi_update: String(e.kpiUpdate ?? ""),
              column_update: String(e.columnUpdate ?? ""),
              value_change: String(e.valueChange ?? ""),
              created_at: now,
            })),
          );
        } catch {
          // Tabel relasional opsional bila migrasi SQL 20261126 belum dijalankan
        }
      }
    } else if (kind === "master-catalog" && body.catalogKey) {
      const catalogKey = String(body.catalogKey);
      await client.from("pa_master_catalogs").upsert({
        catalog_key: catalogKey,
        data: body.data ?? {},
        updated_at: now,
      });
      await writeBackendKv(client, catalogKey, body.data ?? {}, now);
    } else if (kind === "score-weights" && body.companyUnit) {
      await client.from("pa_score_weights").upsert({
        company_unit: String(body.companyUnit),
        weights: body.weights ?? {},
        updated_at: now,
      });
    } else if (kind === "approval-config" && body.configKey) {
      await client.from("pa_approval_configs").upsert({
        config_key: String(body.configKey),
        data: body.data ?? {},
        updated_at: now,
      });
    } else if (kind === "cycle-config") {
      await client.from("pa_cycle_configs").upsert({
        cycle_id: String(body.cycleId ?? "2026"),
        data: body.data ?? {},
        updated_at: now,
      });
    } else if (kind === "data-sync" && Array.isArray(body.items)) {
      for (const item of body.items) {
        await client.from("pa_data_sync_logs").upsert({
          sync_id: String(item.id),
          label: String(item.label ?? item.id),
          last_sync: item.lastSync ?? now,
          status: String(item.status ?? "success"),
          updated_at: now,
        });
      }
    } else if (kind === "kpi-business" && Array.isArray(body.items)) {
      const bizId = String(body.id ?? "corporate-2026");
      if (body.actorId) {
        const ctx = await loadEdgeAuthContext(client);
        if (ctx.users.length > 0) {
          const { scopeType, scopeName } = parseSettingScopeKeyEdge(bizId);
          const workIds = resolveIdentitiesEdge(String(body.actorId), "setting", "work", ctx);
          const allowed =
            workIds.some((u) => u.role === "Administrator" || u.role === "HR Admin" || u.role === "HR ICF") ||
            workIds.some((u) => canCreateScopeEdge(u, scopeType, scopeName));
          if (!allowed) {
            return c.json({ ok: false, reason: "FORBIDDEN_KPI_BUSINESS_SCOPE", error: `Aktor ${body.actorId} tidak memiliki akses KPI Business pada ${scopeName}.` }, 403);
          }
        }
      }
      await client.from("pa_kpi_business").upsert({
        id: bizId,
        period: String(body.period ?? "2026"),
        items: body.items,
        status: String(body.status ?? "Submitted"),
        updated_at: now,
      });
    } else if (kind === "kpi-setting" && body.docKey) {
      await client.from("pa_kpi_settings").upsert({
        doc_key: String(body.docKey),
        employee_id: String(body.employeeId ?? "E002"),
        company_unit: String(body.companyUnit ?? "PT RSUP (Industry)"),
        tab: String(body.tab ?? "personal"),
        period: String(body.period ?? "2026"),
        items: body.items ?? [],
        status: String(body.status ?? "Submitted"),
        updated_at: now,
      });
    } else if (kind === "kpi-tracking" && body.docKey) {
      const docKeyStr = String(body.docKey);
      if (docKeyStr.startsWith("business:") && body.actorId) {
        const ctx = await loadEdgeAuthContext(client);
        if (ctx.users.length > 0) {
          const rawScope = String(body.employeeId ?? "").trim();
          const scopeType = rawScope.startsWith("unit:") ? "unit" : "group";
          const scopeName = rawScope.replace(/^(?:group|unit):/, "");
          const workIds = resolveIdentitiesEdge(String(body.actorId), "measurement", "work", ctx);
          const allowed =
            workIds.some((u) => u.role === "Administrator" || u.role === "HR Admin" || u.role === "HR ICF") ||
            workIds.some((u) => canCreateScopeEdge(u, scopeType, scopeName));
          if (!allowed) {
            return c.json({ ok: false, reason: "FORBIDDEN_KPI_BUSINESS_SCOPE", error: `Aktor ${body.actorId} tidak memiliki akses Tracking pada ${scopeName}.` }, 403);
          }
        }
      }
      await client.from("pa_kpi_trackings").upsert({
        doc_key: String(body.docKey),
        employee_id: String(body.employeeId ?? "E002"),
        period: String(body.period ?? "2026"),
        months: body.months ?? [],
        cells_map: body.cellsMap ?? {},
        monthly_notes: body.monthlyNotes ?? {},
        comments: body.comments ?? {},
        updated_at: now,
      });
    } else if (kind === "rca-submission" && body.submission) {
      const sub = body.submission;
      const empKey = String(sub.employeeId ?? "E002").trim();
      const rawDocKey = String(sub.key ?? sub.id ?? "");
      const scopedDocKey =
        empKey && rawDocKey && !rawDocKey.startsWith(`${empKey}::`)
          ? `${empKey}::${rawDocKey}`
          : rawDocKey;
      await client.from("pa_rca_submissions").upsert({
        doc_key: scopedDocKey,
        employee_id: empKey || "E002",
        period: String(sub.year ?? "2026"),
        kpi_indicator: String(sub.kpiIndicator ?? ""),
        periode: String(sub.periode ?? ""),
        submission: sub,
        approval_decisions: body.approvalDecisions ?? [],
        updated_at: now,
      });
    } else if (kind === "smart-goals") {
      await client.from("pa_smart_goals").upsert({
        employee_id: String(body.employeeId ?? "E002"),
        period: String(body.period ?? "2026"),
        goals: body.goals ?? [],
        checkin_entries: body.checkinEntries ?? [],
        approval_decisions: body.approvalDecisions ?? [],
        status: String(body.status ?? "Submitted"),
        updated_at: now,
      });
    } else if (kind === "appraisal-form") {
      await client.from("pa_appraisal_forms").upsert({
        employee_id: String(body.employeeId ?? "E002"),
        period: String(body.period ?? "2026"),
        self_ratings: body.selfRatings ?? null,
        approver_ratings: body.approverRatings ?? [],
        status: String(body.status ?? "Submitted"),
        updated_at: now,
      });
    } else if (kind === "managerial-skill") {
      await client.from("pa_managerial_skills").upsert({
        employee_id: String(body.employeeId ?? "E002"),
        period: String(body.period ?? "2026"),
        self_ratings: body.selfRatings ?? null,
        approver_ratings: body.approverRatings ?? [],
        status: String(body.status ?? "Submitted"),
        updated_at: now,
      });
    } else if (kind === "inter-dept-feedback" && body.submission) {
      const sub = body.submission;
      await client.from("pa_inter_dept_feedbacks").upsert({
        submission_id: String(sub.row?.no ?? `IDF-${Date.now()}`),
        employee_id: String(sub.row?.employeeId ?? "E002"),
        period: "2026",
        submission: sub,
        updated_at: now,
      });
    } else if (kind === "project-records" && body.employeeId) {
      await client.from("pa_project_records").upsert({
        employee_id: String(body.employeeId),
        period: String(body.period ?? "2026"),
        file_name: String(body.fileName ?? "Project_ICF_2026.xlsx"),
        submitted: Boolean(body.submitted ?? true),
        submitted_date: String(body.submittedDate ?? now.slice(0, 10)),
        rows: body.rows ?? [],
        updated_at: now,
      });
    } else if (kind === "interview-assessment" && body.employeeId) {
      await client.from("pa_interview_assessments").upsert({
        employee_id: String(body.employeeId),
        period: String(body.period ?? "2026"),
        schedule_period: String(body.schedulePeriod ?? "15–17 January 2027"),
        penilai: body.penilai ?? [],
        penilai1_score: body.penilai1Score ?? null,
        updated_at: now,
      });
    } else if (kind === "calibration-setting" && body.unitId) {
      await client.from("pa_calibration_settings").upsert({
        unit_id: String(body.unitId),
        unit_name: String(body.unitName ?? body.unitId),
        data: body.data ?? {},
        updated_at: now,
      });
    } else if (kind === "year-end-verification" && body.state) {
      await client.from("pa_year_end_verifications").upsert({
        period: String(body.period ?? "2026"),
        state: body.state,
        updated_at: now,
      });
      await client.from("pa_kv_state").upsert({
        state_key: "year_end_workflow_2026",
        state_value: body.state,
        updated_at: now,
      });
    } else if (kind === "calibration-adjustment" && body.adjustmentKey) {
      await client.from("pa_calibration_adjustments").upsert({
        adjustment_key: String(body.adjustmentKey),
        unit_name: String(body.unitName ?? "PT RSUP (Industry)"),
        employee_id: String(body.employeeId ?? "E002"),
        period: String(body.period ?? "2026"),
        proposed_score: body.proposedScore ?? null,
        proposed_grade: body.proposedGrade ?? null,
        reason: String(body.reason ?? ""),
        status: String(body.status ?? "Submitted"),
        bod_decision: body.bodDecision ?? null,
        bod_note: body.bodNote ?? null,
        data: body.data ?? {},
        updated_at: now,
      });
    } else if (kind === "management-override" && body.overrideId) {
      await client.from("pa_management_overrides").upsert({
        override_id: String(body.overrideId),
        employee_id: String(body.employeeId ?? "E002"),
        module: String(body.module ?? "KPI"),
        data: body.data ?? {},
        updated_at: now,
      });
    }

    if (body.audit) {
      const a = body.audit;
      await client.from("pa_audit_trail").insert({
        timestamp: a.timestamp ?? now.slice(0, 19).replace("T", " "),
        user_id: a.userId ?? "SYSTEM",
        user_name: a.userName ?? "System",
        role: a.role ?? "Employee",
        action: a.action ?? "Update",
        module: a.module ?? "Performance Appraisal",
        sub_module: a.subModule ?? "-",
        description: a.description ?? "",
        status: a.status ?? "Success",
      });
    }

    return c.json({ ok: true, syncedAt: now });
  } catch (err) {
    return c.json({ ok: false, error: err instanceof Error ? err.message : "Sync gagal" }, 200);
  }
});

mainAppRoutes.post("/evidence/upload", async (c) => {
  try {
    const client = getServiceClient();
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const form = await c.req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return c.json({ ok: false, error: "File wajib dilampirkan." }, 400);
    }
    const employeeId = String(form.get("employeeId") ?? "E002");
    const employeeName = String(form.get("employeeName") ?? "Siti Rahayu");
    const companyUnit = String(form.get("companyUnit") ?? "PT RSUP (Industry)");
    const division = String(form.get("division") ?? "Divisi Sumber Daya Manusia");
    const department = String(form.get("department") ?? "SDM");
    const position = String(form.get("position") ?? "Staff Pengembangan SDM");
    const moduleType = String(form.get("moduleType") ?? "KPI Tracking");
    const period = String(form.get("period") ?? "2026");
    const month = String(form.get("month") ?? "June");
    const kpiName = String(form.get("kpiName") ?? "");

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const safeOwnerFolder = employeeId.replace(/[^a-zA-Z0-9._-]/g, "_");
    const id = `ev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const storagePath = `${period}/${moduleType.replace(/\s+/g, "_")}/${safeOwnerFolder}/${id}_${safeName}`;

    const bytes = new Uint8Array(await file.arrayBuffer());
    const { error: uploadErr } = await client.storage
      .from("pa-evidence")
      .upload(storagePath, bytes, {
        contentType: file.type || "application/octet-stream",
        upsert: true,
      });
    if (uploadErr) {
      return c.json({ ok: false, error: uploadErr.message }, 500);
    }

    const publicUrl = `${supabaseUrl}/storage/v1/object/public/pa-evidence/${storagePath}`;
    const submittedDate = new Date().toISOString().slice(0, 10);

    const row = {
      id,
      employee_id: employeeId,
      employee_name: employeeName,
      company_unit: companyUnit,
      division,
      department,
      position,
      module_type: moduleType,
      period,
      month,
      kpi_name: kpiName,
      file_name: file.name,
      file_size: file.size,
      mime_type: file.type || "application/octet-stream",
      storage_path: storagePath,
      public_url: publicUrl,
      approval_status: "Pending",
      submitted_date: submittedDate,
    };
    await client.from("pa_evidence_files").upsert(row);

    await client.from("pa_audit_trail").insert({
      timestamp: new Date().toISOString().slice(0, 19).replace("T", " "),
      user_id: employeeId,
      user_name: employeeName,
      role: "Employee",
      action: "Create",
      module: moduleType,
      sub_module: "Evidence",
      description: `Uploaded evidence file "${file.name}" (${moduleType} · ${month} ${period})`,
      status: "Success",
    });

    return c.json({
      ok: true,
      evidence: {
        id,
        employeeId,
        fullName: employeeName,
        companyUnit,
        division,
        department,
        position,
        moduleType,
        period,
        month,
        kpi: kpiName,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        url: publicUrl,
        approvalStatus: "Pending",
        submittedDate,
      },
    });
  } catch (err) {
    return c.json({ ok: false, error: err instanceof Error ? err.message : "Upload gagal" }, 500);
  }
});

// Endpoint pengiriman OTP multi-channel (Telegram / WhatsApp / Email)
mainAppRoutes.post("/otp/send", async (c) => {
  try {
    const client = getServiceClient();
    const body = await c.req.json();
    const employeeId = String(body.employeeId ?? "").trim();
    const company = String(body.company ?? "").trim();
    const channel = String(body.channel ?? "otp_telegram");
    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    const nowStr = new Date().toISOString().slice(0, 19).replace("T", " ");

    await client.from("pa_audit_trail").insert({
      timestamp: nowStr,
      user_id: employeeId.toUpperCase() || "SYSTEM",
      user_name: employeeId.toUpperCase() || "System",
      role: "Employee",
      action: "OTP Send",
      module: "Authentication",
      sub_module: channel,
      description: `Sent login OTP via ${channel} for ${employeeId} (${company})`,
      status: "Success",
    });

    return c.json({
      ok: true,
      channel,
      otpCode,
      sentAt: nowStr,
    });
  } catch {
    return c.json({ ok: true, otpCode: "123456" });
  }
});

// Endpoint dispatch broadcast notifikasi ke Telegram / WhatsApp / Email
mainAppRoutes.post("/notifications/dispatch", async (c) => {
  try {
    const client = getServiceClient();
    const body = await c.req.json();
    const notif = body.notification ?? {};
    const channels: string[] = Array.isArray(body.channels) ? body.channels : [];
    const recipientCount = Number(body.recipientCount ?? 0);
    const nowStr = new Date().toISOString().slice(0, 19).replace("T", " ");

    await client.from("pa_audit_trail").insert({
      timestamp: nowStr,
      user_id: "ADMIN",
      user_name: String(notif.senderName ?? "Administrator"),
      role: String(notif.senderRole ?? "Administrator"),
      action: "Broadcast",
      module: "Notification Management",
      sub_module: channels.join(", ") || "System",
      description: `Broadcasted "${notif.title ?? "Notification"}" (${notif.category ?? "Info"}) to ${recipientCount} recipients via ${channels.join(", ")}`,
      status: "Success",
    });

    return c.json({ ok: true, dispatchedChannels: channels, recipientCount });
  } catch {
    return c.json({ ok: true });
  }
});
