// Vercel Serverless Function — jembatan langsung ke Supabase memakai SUPABASE_SERVICE_ROLE_KEY
// yang otomatis disuntikkan saat klik "Connect project" di integrasi Supabase <-> Vercel.

function getSupabaseConfig() {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    ""
  ).trim().replace(/\/+$/, "");

  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ""
  ).trim();

  return { url, key, isServiceRole: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY) };
}

function mergePasswordMaps(a, b) {
  const out = {};
  const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
  for (const k of keys) {
    const ra = a && a[k];
    const rb = b && b[k];
    if (ra && !rb) { out[k] = ra; continue; }
    if (rb && !ra) { out[k] = rb; continue; }
    if (!ra || !rb) continue;
    const aHas = Boolean(ra.passwordDigest);
    const bHas = Boolean(rb.passwordDigest);
    const aReset = String(ra.passwordResetAt || "");
    const bReset = String(rb.passwordResetAt || "");
    const aTs = String(ra.updatedAt || "");
    const bTs = String(rb.updatedAt || "");
    if (aHas && !bHas) out[k] = bReset && bReset > aTs ? rb : ra;
    else if (bHas && !aHas) out[k] = aReset && aReset > bTs ? ra : rb;
    else out[k] = bTs >= aTs ? rb : ra;
  }
  return out;
}

async function pgRest(cfg, pathAndQuery, init = {}) {
  const headers = {
    apikey: cfg.key,
    Authorization: `Bearer ${cfg.key}`,
    "Content-Type": "application/json",
    ...(init.headers || {}),
  };
  return fetch(`${cfg.url}/rest/v1/${pathAndQuery}`, { ...init, headers });
}

function canonicalizeUnitName(raw) {
  const s = String(raw ?? "").trim();
  const u = s.toUpperCase().replace(/\s+/g, " ");
  if (u === "ASD" || u === "RSUP ASD" || u === "PT. RSUP ASD" || u === "PT RSUP (ASD)" || u === "PT RSUP ASD") {
    return "PT RSUP ASD";
  }
  return s;
}

function canonicalizeGroupNameServer(raw) {
  const s = String(raw ?? "").trim();
  if (!s) return "";
  const u = s.toUpperCase().replace(/\s+/g, " ");
  if (u === "RSUP GROUP" || u === "KPI RSUP GROUP") return "RSUP Group";
  if (u === "SAMBU GROUP" || u === "KPI SAMBU GROUP") return "Sambu Group";
  return s;
}

function inferGroupNameForUnitServer(unitRaw) {
  const u = canonicalizeUnitName(unitRaw).toUpperCase();
  if (u.includes("SAMBU") || u.includes("GUNTUNG") || u.includes("KUALA ENOK")) {
    return "Sambu Group";
  }
  return "RSUP Group";
}

function normGroupKeyServer(val) {
  return String(val ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s*\/\s*/g, "/")
    .replace(/\s+/g, " ");
}

function isDirectorUserServer(u) {
  if (!u) return false;
  const g = normGroupKeyServer(u.groupings);
  if (g === "gm/vgm" || g === "level gm/vgm") return false;
  if (g === "direktur/director" || g === "director" || g === "direktur") return true;
  return u.role === "Director" || u.role === "DirectorNonOpr";
}

function isGmOrVgmUserServer(u) {
  if (!u || isDirectorUserServer(u)) return false;
  const r = String(u.role ?? "").trim().toLowerCase();
  if (r === "gm" || r === "vgm") return true;
  const g = normGroupKeyServer(u.groupings);
  return g === "gm/vgm" || g === "level gm/vgm";
}

function isSameUnitServer(a, b) {
  const ca = canonicalizeUnitName(a).toLowerCase();
  const cb = canonicalizeUnitName(b).toLowerCase();
  return Boolean(ca && cb && ca === cb);
}

function normEmpKeyServer(id) {
  const s = String(id ?? "").trim().toUpperCase();
  if (!s) return "";
  const m = s.replace(/^EMP-MI-/i, "").match(/^(?:EMP-?|E)0*(\d+)$/i);
  return m ? `EMP-${m[1].padStart(3, "0")}` : s;
}

function sameEmpServer(a, b) {
  const na = normEmpKeyServer(a);
  const nb = normEmpKeyServer(b);
  return Boolean(na && nb && na === nb);
}

function cleanApproverRef(val) {
  const s = String(val ?? "").trim();
  if (!s) return "";
  const u = s.toUpperCase();
  if (u === "-" || u === "—" || u === "N/A" || u === "NA" || u === "NULL" || u === "UNDEFINED") return "";
  return s;
}

function normalizeApproverPairServer(rawAp1, rawAp2) {
  const a1 = cleanApproverRef(rawAp1);
  const a2 = cleanApproverRef(rawAp2);
  if (a1 && !a2) return { regNoAp1: a1, regNoAp2: a1 };
  if (!a1 && a2) return { regNoAp1: a2, regNoAp2: a2 };
  return { regNoAp1: a1, regNoAp2: a2 };
}

function toPaUserRow(u, now, mode = "full") {
  const apPair = normalizeApproverPairServer(u.regNoAp1 ?? u.reg_no_ap1, u.regNoAp2 ?? u.reg_no_ap2);
  const empIdStr = String(u.employeeId ?? u.employee_id ?? "").trim();
  const base = {
    employee_id: empIdStr,
    name: String(u.name || "-"),
    email: String(u.email ?? ""),
    position: String(u.position || "-"),
    company: canonicalizeUnitName(u.company || "PT RSUP (Industry)"),
    unit_id: String(u.unitId || u.unit_id || "IND"),
    division: String(u.division || "-"),
    department: String(u.department || "-"),
    grade: String(u.grade || "Grade 5"),
    role: String(u.role || "Employee"),
    groupings: String(u.groupings || "Operasional"),
    status: u.status === "Inactive" ? "Inactive" : "Active",
    last_login: String(u.lastLogin ?? u.last_login ?? ""),
    updated_at: now,
  };
  if (mode === "minimal" || mode === true) return base;
  const rawRegNo = String(u.regNo ?? u.reg_no ?? "").trim();
  const extended = {
    ...base,
    no: String(u.no ?? ""),
    reg_no: rawRegNo || empIdStr,
    bagian: String(u.bagian ?? ""),
    join_date: String(u.joinDate ?? u.join_date ?? ""),
    telegram_no: String(u.telegramNo ?? u.telegram_no ?? ""),
    reg_no_ap1: apPair.regNoAp1,
    reg_no_ap2: apPair.regNoAp2,
    is_hr_unit_checker: Boolean(u.isHrUnitChecker ?? u.is_hr_unit_checker ?? base.role === "HR Unit"),
    is_hr_icf_validator: Boolean(
      u.isHrIcfValidator ?? u.is_hr_icf_validator ?? (base.role === "HR ICF" || base.role === "Administrator"),
    ),
  };
  if (mode === "legacy") return extended;
  const rawCheckerUnits = Array.isArray(u.checkerUnits)
    ? u.checkerUnits
    : Array.isArray(u.checker_units)
      ? u.checker_units
      : [];
  const rawManagedUnits = Array.isArray(u.managedUnits)
    ? u.managedUnits
    : Array.isArray(u.managed_units)
      ? u.managed_units
      : [];
  const rawKpiBizCheckerUnits = Array.isArray(u.kpiBusinessCheckerUnits)
    ? u.kpiBusinessCheckerUnits
    : Array.isArray(u.kpi_business_checker_units)
      ? u.kpi_business_checker_units
      : [];
  const rawKpiBizCreateGroups = Array.isArray(u.kpiBusinessCreateGroups)
    ? u.kpiBusinessCreateGroups
    : Array.isArray(u.kpi_business_create_groups)
      ? u.kpi_business_create_groups
      : [];
  const rawKpiBizCreateUnits = Array.isArray(u.kpiBusinessCreateUnits)
    ? u.kpiBusinessCreateUnits
    : Array.isArray(u.kpi_business_create_units)
      ? u.kpi_business_create_units
      : [];
  const rawCalRoleMap =
    u.calibrationRoleByUnit && typeof u.calibrationRoleByUnit === "object"
      ? u.calibrationRoleByUnit
      : u.calibration_role_by_unit && typeof u.calibration_role_by_unit === "object"
        ? u.calibration_role_by_unit
        : {};
  const normCalRoleMap = {};
  for (const [k, v] of Object.entries(rawCalRoleMap)) {
    const val = String(v ?? "").trim();
    if (val === "approver" || val === "mengetahui" || val === "readonly" || val === "") {
      normCalRoleMap[canonicalizeUnitName(k)] = val;
    }
  }
  const rawSoyRoleMap =
    u.soyCalibrationRoleByUnit && typeof u.soyCalibrationRoleByUnit === "object"
      ? u.soyCalibrationRoleByUnit
      : u.soy_calibration_role_by_unit && typeof u.soy_calibration_role_by_unit === "object"
        ? u.soy_calibration_role_by_unit
        : {};
  const normSoyRoleMap = {};
  for (const [k, v] of Object.entries(rawSoyRoleMap)) {
    const val = String(v ?? "").trim();
    if (val === "approver" || val === "mengetahui" || val === "readonly" || val === "") {
      normSoyRoleMap[canonicalizeUnitName(k)] = val;
    }
  }
  const normCreateGroups = Array.from(
    new Set(rawKpiBizCreateGroups.map((x) => canonicalizeGroupNameServer(x)).filter(Boolean)),
  );
  const normCreateUnits = Array.from(
    new Set(rawKpiBizCreateUnits.map((x) => canonicalizeUnitName(x)).filter(Boolean)),
  );
  const explicitCreator = u.isKpiBusinessCreator ?? u.is_kpi_business_creator;
  const pre20261126Row = {
    ...extended,
    appraisal_status: (u.appraisalStatus ?? u.appraisal_status) === "Inactive" ? "Inactive" : "Active",
    checker_units: Array.from(new Set(rawCheckerUnits.map((x) => canonicalizeUnitName(x)).filter(Boolean))),
    managed_units: Array.from(new Set(rawManagedUnits.map((x) => canonicalizeUnitName(x)).filter(Boolean))),
    is_kpi_business_checker: Boolean(u.isKpiBusinessChecker ?? u.is_kpi_business_checker ?? false),
    kpi_business_checker_units: Array.from(
      new Set(
        rawKpiBizCheckerUnits
          .map((x) => (String(x ?? "").trim() === "KPI Group" ? "KPI Group" : canonicalizeUnitName(x)))
          .filter(Boolean),
      ),
    ),
    calibration_role_by_unit: normCalRoleMap,
    soy_calibration_role_by_unit: normSoyRoleMap,
    director_calibration_role: String(u.directorCalibrationRole ?? u.director_calibration_role ?? ""),
  };
  if (mode === "pre20261126") return pre20261126Row;
  return {
    ...pre20261126Row,
    is_kpi_business_creator:
      typeof explicitCreator === "boolean"
        ? explicitCreator
        : normCreateGroups.length > 0 || normCreateUnits.length > 0,
    kpi_business_create_groups: normCreateGroups,
    kpi_business_create_units: normCreateUnits,
  };
}

async function loadServerAuthContext(cfg) {
  const [kvRes, usersRes] = await Promise.all([
    pgRest(
      cfg,
      "pa_kv_state?select=state_key,state_value&state_key=in.(pa_managed_users_v1,pa_approval_delegations_v2,pa_approval_takeovers_v1)",
    ),
    pgRest(cfg, "pa_users?select=*"),
  ]);
  const kvRows = kvRes.ok ? await kvRes.json() : [];
  const dbUsers = usersRes.ok ? await usersRes.json() : [];
  const kvMap = {};
  if (Array.isArray(kvRows)) {
    for (const r of kvRows) {
      if (r && r.state_key) kvMap[r.state_key] = r.state_value;
    }
  }
  const dbByEmp = new Map();
  if (Array.isArray(dbUsers)) {
    for (const du of dbUsers) {
      const k = normEmpKeyServer(du && du.employee_id);
      if (k) dbByEmp.set(k, du);
    }
  }
  const rawKvUsers = Array.isArray(kvMap.pa_managed_users_v1) ? kvMap.pa_managed_users_v1 : [];
  const users = [];
  const seenEmpUnit = new Set();
  for (const ku of rawKvUsers) {
    if (!ku || typeof ku !== "object") continue;
    const empId = String(ku.employeeId ?? ku.employee_id ?? "").trim();
    if (!empId) continue;
    const dbU = dbByEmp.get(normEmpKeyServer(empId));
    const comp = canonicalizeUnitName(ku.company ?? dbU?.company ?? "");
    const createGroups = Array.isArray(ku.kpiBusinessCreateGroups)
      ? ku.kpiBusinessCreateGroups
      : Array.isArray(dbU?.kpi_business_create_groups)
        ? dbU.kpi_business_create_groups
        : [];
    const createUnits = Array.isArray(ku.kpiBusinessCreateUnits)
      ? ku.kpiBusinessCreateUnits
      : Array.isArray(dbU?.kpi_business_create_units)
        ? dbU.kpi_business_create_units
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
        ? ku.kpiBusinessCheckerUnits
        : Array.isArray(dbU?.kpi_business_checker_units)
          ? dbU.kpi_business_checker_units
          : [],
      isKpiBusinessCreator:
        typeof expCreator === "boolean" ? expCreator : createGroups.length > 0 || createUnits.length > 0,
      kpiBusinessCreateGroups: createGroups.map((g) => canonicalizeGroupNameServer(g)).filter(Boolean),
      kpiBusinessGroupsConfigured: Boolean(ku.kpiBusinessGroupsConfigured),
      kpiBusinessCreateUnits: createUnits.map((u) => canonicalizeUnitName(u)).filter(Boolean),
    });
    seenEmpUnit.add(`${normEmpKeyServer(empId)}::${comp.toLowerCase()}`);
  }
  if (Array.isArray(dbUsers)) {
    for (const du of dbUsers) {
      const empId = String(du?.employee_id ?? "").trim();
      if (!empId) continue;
      const comp = canonicalizeUnitName(du?.company ?? "");
      const sig = `${normEmpKeyServer(empId)}::${comp.toLowerCase()}`;
      if (seenEmpUnit.has(sig)) continue;
      const createGroups = Array.isArray(du?.kpi_business_create_groups) ? du.kpi_business_create_groups : [];
      const createUnits = Array.isArray(du?.kpi_business_create_units) ? du.kpi_business_create_units : [];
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
        kpiBusinessCheckerUnits: Array.isArray(du?.kpi_business_checker_units) ? du.kpi_business_checker_units : [],
        isKpiBusinessCreator:
          typeof expCreator === "boolean" ? expCreator : createGroups.length > 0 || createUnits.length > 0,
        kpiBusinessCreateGroups: createGroups.map((g) => canonicalizeGroupNameServer(g)).filter(Boolean),
        kpiBusinessCreateUnits: createUnits.map((u) => canonicalizeUnitName(u)).filter(Boolean),
      });
    }
  }
  const delegations =
    kvMap.pa_approval_delegations_v2 && typeof kvMap.pa_approval_delegations_v2 === "object"
      ? Object.values(kvMap.pa_approval_delegations_v2)
      : [];
  const takeovers =
    kvMap.pa_approval_takeovers_v1 && typeof kvMap.pa_approval_takeovers_v1 === "object"
      ? Object.values(kvMap.pa_approval_takeovers_v1)
      : [];
  return { users, delegations, takeovers };
}

function doesUserMatchRefServer(user, refVal, allUsers) {
  const ref = String(refVal ?? "").trim().toLowerCase();
  if (!ref || !user) return false;
  const reg = String(user.regNo ?? "").trim().toLowerCase();
  const emp = String(user.employeeId ?? "").trim().toLowerCase();
  if ((reg && reg === ref) || (emp && emp === ref)) return true;
  if (/^(?:emp-?|e)\d+$/i.test(ref) && /^(?:emp-?|e)\d+$/i.test(emp)) {
    return sameEmpServer(ref, emp);
  }
  const nm = String(user.name ?? "").trim().toLowerCase();
  if (nm && nm === ref) {
    const idCollision = allUsers.some(
      (u) => String(u.regNo ?? "").trim().toLowerCase() === ref || String(u.employeeId ?? "").trim().toLowerCase() === ref,
    );
    if (idCollision) return false;
    return allUsers.filter((u) => String(u.name ?? "").trim().toLowerCase() === ref).length === 1;
  }
  return false;
}

function resolveEffectiveIdentitiesServer(actorId, phase, mode, ctx) {
  const modKey = phase === "setting" ? "kpiSetting" : "kpiTracking";
  const directUsers = ctx.users.filter((u) => sameEmpServer(u.employeeId, actorId));
  const out = [...directUsers];
  for (const d of ctx.delegations) {
    if (!d || !d.active || !d[modKey]) continue;
    if (!sameEmpServer(d.delegateEmployeeId, actorId)) continue;
    const acc = d.access || {};
    const allowed =
      mode === "approve"
        ? Boolean(acc.approve)
        : Boolean(acc.create || acc.edit);
    if (!allowed) continue;
    for (const du of ctx.users) {
      if (sameEmpServer(du.employeeId, d.delegatorEmployeeId)) out.push(du);
    }
  }
  if (mode === "approve") {
    for (const t of ctx.takeovers) {
      if (!t || !t.active) continue;
      if (!sameEmpServer(t.takeOverByEmployeeId, actorId)) continue;
      const mods = Array.isArray(t.modules) && t.modules.length > 0 ? t.modules : [modKey];
      if (!mods.includes(modKey)) continue;
      for (const su of ctx.users) {
        if (sameEmpServer(su.employeeId, t.subordinateEmployeeId)) out.push(su);
      }
    }
  }
  return out;
}

function canIdentityCreateOrTrackScopeServer(u, scopeType, scopeName) {
  if (!u) return false;
  if (scopeType === "group") {
    const g = canonicalizeGroupNameServer(scopeName).toLowerCase();
    if (isDirectorUserServer(u)) {
      const expGroups = (u.kpiBusinessCreateGroups || []).map((x) => canonicalizeGroupNameServer(x)).filter(Boolean);
      if (expGroups.length > 0 || u.kpiBusinessGroupsConfigured) {
        return expGroups.some((x) => x.toLowerCase() === g);
      }
      return inferGroupNameForUnitServer(u.company).toLowerCase() === g;
    }
    if (!u.isKpiBusinessCreator) return false;
    return (u.kpiBusinessCreateGroups || []).some((x) => canonicalizeGroupNameServer(x).toLowerCase() === g);
  }
  if (isGmOrVgmUserServer(u) && isSameUnitServer(u.company, scopeName)) {
    return true;
  }
  if (!u.isKpiBusinessCreator) return false;
  return (u.kpiBusinessCreateUnits || []).some((x) => isSameUnitServer(x, scopeName));
}

function canIdentityCheckUnitServer(u, unitName) {
  if (!u || !u.isKpiBusinessChecker) return false;
  const scopes = (u.kpiBusinessCheckerUnits || []).filter(Boolean);
  if (scopes.length === 0) return true;
  return scopes.some((s) => s !== "KPI Group" && isSameUnitServer(s, unitName));
}

function resolveEffectiveStageServer(scopeType, scopeName, rec, allUsers) {
  if (!rec || typeof rec !== "object") return "unsubmitted";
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
  const owner = resolveUnitOwnerServer(scopeName, rec, allUsers);
  const ap1Ref = cleanApproverRef(owner?.regNoAp1);
  const ap2Ref = cleanApproverRef(owner?.regNoAp2);
  const sameAp = Boolean(ap1Ref && ap2Ref && ap1Ref.toLowerCase() === ap2Ref.toLowerCase());
  const ap1Done = Boolean(rec.ap1Approved || rec.directorApproved);
  const ap2Done = Boolean(rec.ap2Approved || rec.directorApproved || (sameAp && ap1Done));
  if (ap1Ref && !ap1Done) return "pending_ap1";
  if (ap2Ref && !sameAp && !ap2Done) return "pending_ap2";
  return "validated";
}

function resolveUnitOwnerServer(unitName, rec, allUsers) {
  const canonUnit = canonicalizeUnitName(unitName);
  if (rec?.submittedRegNo) {
    const rLow = String(rec.submittedRegNo).trim().toLowerCase();
    const byReg = allUsers.find((u) => isSameUnitServer(u.company, canonUnit) && String(u.regNo ?? "").toLowerCase() === rLow);
    if (byReg) return byReg;
  }
  if (rec?.submittedById) {
    const byEmp =
      allUsers.find((u) => isSameUnitServer(u.company, canonUnit) && sameEmpServer(u.employeeId, rec.submittedById)) ||
      allUsers.find((u) => sameEmpServer(u.employeeId, rec.submittedById));
    if (byEmp) return byEmp;
  }
  return (
    allUsers.find((u) => u.status === "Active" && canIdentityCreateOrTrackScopeServer(u, "unit", canonUnit)) ||
    allUsers.find((u) => u.status === "Active" && isGmOrVgmUserServer(u) && isSameUnitServer(u.company, canonUnit))
  );
}

function parseSettingScopeKeyServer(recordKey) {
  const clean = String(recordKey ?? "").trim();
  if (clean.startsWith("unit-")) {
    return { scopeType: "unit", scopeName: canonicalizeUnitName(clean.slice("unit-".length)) };
  }
  if (clean.startsWith("corporate-unit-")) {
    return { scopeType: "unit", scopeName: canonicalizeUnitName(clean.slice("corporate-unit-".length)) };
  }
  const rawGrp = clean.replace(/^corporate-/, "") || "RSUP Group";
  return { scopeType: "group", scopeName: canonicalizeGroupNameServer(rawGrp) || rawGrp };
}

async function validateKpiBusinessStatusTransitionServer(cfg, stateKey, recordKey, prevRec, nextRec, actorId) {
  const phase = stateKey === "pa_kpi_business_tracking_status_v1" ? "measurement" : "setting";
  const { scopeType, scopeName } = parseSettingScopeKeyServer(recordKey);
  const nextStageRaw = String(nextRec?.stage ?? "");

  // Invarian mutlak KPI Group: 2-step saja (Submitted -> Validated), dilarang masuk Checker / AP1 / AP2 / Director
  if (
    scopeType === "group" &&
    (nextStageRaw === "pending_checker" ||
      nextStageRaw === "pending_ap1" ||
      nextStageRaw === "pending_ap2" ||
      nextStageRaw === "pending_director")
  ) {
    return { ok: false, error: "Alur KPI Group hanya memiliki 2 tahap (Submitted -> Validated oleh HR ICF)." };
  }

  const ctx = await loadServerAuthContext(cfg);
  if (ctx.users.length === 0) {
    return { ok: true };
  }

  const prevStage = resolveEffectiveStageServer(scopeType, scopeName, prevRec, ctx.users);
  const nextStage = resolveEffectiveStageServer(scopeType, scopeName, nextRec, ctx.users);
  const cleanActorId = String(actorId || nextRec?.validatedById || nextRec?.ap2ApprovedById || nextRec?.ap1ApprovedById || nextRec?.checkedById || nextRec?.submittedActorId || nextRec?.submittedById || "").trim();

  // 1. Submit baru / Resubmit dari unsubmitted / revision / validated (siklus bulan tracking berikutnya)
  if (
    nextRec?.submitted &&
    !nextRec?.approved &&
    ((scopeType === "group" && nextStage === "pending_validator" && !prevRec?.submitted) ||
      (scopeType === "unit" && nextStage === "pending_checker" && (!prevRec?.submitted || prevStage === "validated" || prevStage === "revision")) ||
      (scopeType === "group" && nextStage === "pending_validator" && (prevStage === "validated" || prevStage === "revision")))
  ) {
    if (!cleanActorId) return { ok: true };
    const workIds = resolveEffectiveIdentitiesServer(cleanActorId, phase, "work", ctx);
    const isAdminOrHr = workIds.some((u) => u.role === "Administrator" || u.role === "HR Admin" || u.role === "HR ICF");
    const allowed =
      isAdminOrHr ||
      workIds.some((u) => canIdentityCreateOrTrackScopeServer(u, scopeType, scopeName));
    if (!allowed) {
      return { ok: false, error: `Aktor ${cleanActorId} tidak memiliki akses Create & Tracking pada ${scopeName}.` };
    }
    return { ok: true };
  }

  // 2. Cancel Submit -> kembali ke unsubmitted (hanya bila belum diproses approver)
  if (!nextRec?.submitted && nextStage === "unsubmitted") {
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
    if (!cleanActorId) return { ok: true };
    const workIds = resolveEffectiveIdentitiesServer(cleanActorId, phase, "work", ctx);
    const isAdminOrHr = workIds.some((u) => u.role === "Administrator" || u.role === "HR Admin" || u.role === "HR ICF");
    const allowed =
      isAdminOrHr ||
      sameEmpServer(cleanActorId, prevRec?.submittedById) ||
      sameEmpServer(cleanActorId, prevRec?.submittedActorId) ||
      workIds.some((u) => canIdentityCreateOrTrackScopeServer(u, scopeType, scopeName));
    return allowed ? { ok: true } : { ok: false, error: "Aktor tidak berwenang membatalkan submit ini." };
  }

  const approveIds = cleanActorId ? resolveEffectiveIdentitiesServer(cleanActorId, phase, "approve", ctx) : [];
  const owner = scopeType === "unit" ? resolveUnitOwnerServer(scopeName, prevRec?.submitted ? prevRec : nextRec, ctx.users) : null;
  const ap1Ref = cleanApproverRef(owner?.regNoAp1);
  const ap2Ref = cleanApproverRef(owner?.regNoAp2);

  const canActOnPrevStage = () => {
    if (!cleanActorId) return true;
    if (prevStage === "pending_checker") {
      return scopeType === "unit" && approveIds.some((u) => canIdentityCheckUnitServer(u, scopeName));
    }
    if (prevStage === "pending_ap1") {
      return scopeType === "unit" && Boolean(ap1Ref) && approveIds.some((u) => doesUserMatchRefServer(u, ap1Ref, ctx.users));
    }
    if (prevStage === "pending_ap2") {
      return scopeType === "unit" && Boolean(ap2Ref) && approveIds.some((u) => doesUserMatchRefServer(u, ap2Ref, ctx.users));
    }
    if (prevStage === "pending_validator") {
      return approveIds.some((u) => Boolean(u.isHrIcfValidator));
    }
    return false;
  };

  // 3. Revision
  if (nextStage === "revision") {
    if (prevStage === "unsubmitted" || prevStage === "validated") {
      return { ok: false, error: "Pengajuan tidak sedang berada pada tahap approval aktif untuk direvisi." };
    }
    if (!String(nextRec?.revisionNote ?? "").trim()) {
      return { ok: false, error: "Catatan revisi wajib diisi." };
    }
    if (!canActOnPrevStage()) {
      return { ok: false, error: "Aktor tidak berwenang meminta revisi pada tahap aktif saat ini." };
    }
    return { ok: true };
  }

  // 4. Forward progression (Group: Submitted -> Validated; Unit: Checked -> HR ICF Validate -> AP1 -> AP2 -> Validated)
  if (prevStage === "pending_checker") {
    if (scopeType !== "unit" || !nextRec?.checked || nextRec?.approved) {
      return { ok: false, error: "Transisi dari tahap Checker tidak valid." };
    }
    if (!canActOnPrevStage()) {
      return { ok: false, error: "Aktor bukan Checker KPI Business yang berwenang untuk unit ini." };
    }
    return { ok: true };
  }

  if (prevStage === "pending_ap1") {
    if (
      scopeType !== "unit" ||
      !nextRec?.ap1Approved ||
      (nextStage !== "pending_ap2" && nextStage !== "validated" && nextStage !== "pending_validator")
    ) {
      return { ok: false, error: "Transisi dari tahap AP1 tidak valid." };
    }
    if (!canActOnPrevStage()) {
      return { ok: false, error: "Aktor bukan Approver 1 (atau penerima delegasi/takeover sah) untuk Owner KPI Unit ini." };
    }
    return { ok: true };
  }

  if (prevStage === "pending_ap2") {
    if (
      scopeType !== "unit" ||
      !nextRec?.ap2Approved ||
      (nextStage !== "validated" && nextStage !== "pending_validator")
    ) {
      return { ok: false, error: "Transisi dari tahap AP2 tidak valid." };
    }
    if (!canActOnPrevStage()) {
      return { ok: false, error: "Aktor bukan Approver 2 (atau penerima delegasi/takeover sah) untuk Owner KPI Unit ini." };
    }
    return { ok: true };
  }

  if (prevStage === "pending_validator") {
    if (scopeType === "group" && nextStage !== "validated") {
      return { ok: false, error: "Tahap HR ICF Validator hanya dapat menghasilkan status Validated atau Revision." };
    }
    if (
      scopeType === "unit" &&
      nextStage !== "pending_ap1" &&
      nextStage !== "pending_ap2" &&
      nextStage !== "validated"
    ) {
      return { ok: false, error: "Transisi HR ICF Validator pada KPI Unit tidak valid." };
    }
    if (!canActOnPrevStage()) {
      return { ok: false, error: "Aktor tidak memiliki kewenangan Approval Validate HR ICF." };
    }
    return { ok: true };
  }

  return { ok: true };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  const cfg = getSupabaseConfig();
  if (!cfg.url || !cfg.key) {
    return res.status(200).json({ ok: false, reason: "ENV_NOT_CONFIGURED" });
  }

  try {
    if (req.method === "GET") {
      const keysParam = String((req.query && req.query.keys) || "").trim();
      const kvQuery = keysParam
        ? `pa_kv_state?select=state_key,state_value&state_key=in.(${keysParam
            .split(",")
            .map((k) => encodeURIComponent(k.trim()))
            .filter(Boolean)
            .join(",")})`
        : "pa_kv_state?select=state_key,state_value";

      // Kirim daftar user HANYA bila diminta (tanpa `keys` = bootstrap penuh, atau
      // keys menyertakan pa_managed_users_v1). Tanpa ini, setiap refresh KV ikut
      // mengirim seluruh isi pa_users (~250 KB) dan menjalankan normalisasi PATCH.
      const wantsUsers =
        !keysParam || keysParam.split(",").some((k) => k.trim() === "pa_managed_users_v1");

      const [kvRes, usersRes] = await Promise.all([
        pgRest(cfg, kvQuery),
        wantsUsers ? pgRest(cfg, "pa_users?select=*&order=employee_id.asc") : Promise.resolve(null),
      ]);
      const mwRes = keysParam ? null : await pgRest(cfg, "pa_module_windows?select=*");
      const catRes = keysParam ? null : await pgRest(cfg, "pa_master_catalogs?select=*");
      const calSetRes = keysParam ? null : await pgRest(cfg, "pa_calibration_settings?select=*");
      const schedRes = keysParam ? null : await pgRest(cfg, "pa_interview_schedules?select=*&order=updated_at.desc");

      const kvRows = kvRes.ok ? await kvRes.json() : [];
      const users = usersRes && usersRes.ok ? await usersRes.json() : [];
      const moduleWindows = mwRes && mwRes.ok ? await mwRes.json() : [];
      const masterCatalogs = catRes && catRes.ok ? await catRes.json() : [];
      const calibrationSettings = calSetRes && calSetRes.ok ? await calSetRes.json() : [];
      const interviewSchedules = schedRes && schedRes.ok ? await schedRes.json() : [];
      // Auto-migrate baris pa_users di database yang masih bernama "ASD" / "RSUP ASD" -> "PT RSUP ASD"
      if (wantsUsers && Array.isArray(users) && users.some((u) => u && (u.company === "ASD" || u.company === "RSUP ASD"))) {
        const nowIso = new Date().toISOString();
        await pgRest(cfg, "pa_users?company=in.(ASD,RSUP%20ASD)", {
          method: "PATCH",
          body: JSON.stringify({ company: "PT RSUP ASD", updated_at: nowIso }),
        });
        for (const u of users) {
          if (u && u.company) u.company = canonicalizeUnitName(u.company);
        }
      }
      // Auto-normalize pasangan reg_no_ap1 & reg_no_ap2 di pa_users jika salah satu kosong
      if (wantsUsers && Array.isArray(users)) {
        const nowIso = new Date().toISOString();
        for (const u of users) {
          if (!u) continue;
          const norm = normalizeApproverPairServer(u.reg_no_ap1, u.reg_no_ap2);
          if (norm.regNoAp1 !== String(u.reg_no_ap1 ?? "") || norm.regNoAp2 !== String(u.reg_no_ap2 ?? "")) {
            u.reg_no_ap1 = norm.regNoAp1;
            u.reg_no_ap2 = norm.regNoAp2;
            if (u.employee_id) {
              await pgRest(cfg, `pa_users?employee_id=eq.${encodeURIComponent(String(u.employee_id))}`, {
                method: "PATCH",
                body: JSON.stringify({ reg_no_ap1: norm.regNoAp1, reg_no_ap2: norm.regNoAp2, updated_at: nowIso }),
              });
            }
          }
        }
      }
      const kvMap = {};
      if (Array.isArray(kvRows)) {
        for (const r of kvRows) {
          if (r && r.state_key) kvMap[r.state_key] = r.state_value;
        }
      }
      return res.status(200).json({
        ok: kvRes.ok || Boolean(usersRes && usersRes.ok),
        isServiceRole: cfg.isServiceRole,
        supabaseHost: cfg.url.replace(/^https?:\/\//, ""),
        kvStatus: kvRes.status,
        usersStatus: usersRes ? usersRes.status : 0,
        kvStates: Array.isArray(kvRows) ? kvRows : [],
        kvMap,
        users: Array.isArray(users) ? users : [],
        moduleWindows: Array.isArray(moduleWindows) ? moduleWindows : [],
        masterCatalogs: Array.isArray(masterCatalogs) ? masterCatalogs : [],
        calibrationSettings: Array.isArray(calibrationSettings) ? calibrationSettings : [],
        interviewSchedules: Array.isArray(interviewSchedules) ? interviewSchedules : [],
      });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      const kind = String(body.kind || "");
      const now = new Date().toISOString();

      if (kind === "kv-state" && body.stateKey) {
        const stateKey = String(body.stateKey);
        let valueToWrite = body.stateValue ?? {};
        if (stateKey === "pa_user_password_security_v1" && valueToWrite && typeof valueToWrite === "object") {
          const prevRes = await pgRest(cfg, `pa_kv_state?select=state_value&state_key=eq.${encodeURIComponent(stateKey)}&limit=1`);
          const prevRows = prevRes.ok ? await prevRes.json() : [];
          const prevVal = prevRows && prevRows[0] ? prevRows[0].state_value : {};
          valueToWrite = mergePasswordMaps(prevVal, valueToWrite);
        }
        const up = await pgRest(cfg, "pa_kv_state?on_conflict=state_key", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({ state_key: stateKey, state_value: valueToWrite, updated_at: now }),
        });
        return res.status(200).json({ ok: up.ok, status: up.status });
      }

      if (kind === "kv-map-merge" && body.stateKey && body.recordKey) {
        const stateKey = String(body.stateKey);
        const recordKey = String(body.recordKey);
        const prevRes = await pgRest(cfg, `pa_kv_state?select=state_value&state_key=eq.${encodeURIComponent(stateKey)}&limit=1`);
        const prevRows = prevRes.ok ? await prevRes.json() : [];
        const prevObj = prevRows && prevRows[0] && typeof prevRows[0].state_value === "object" && !Array.isArray(prevRows[0].state_value)
          ? prevRows[0].state_value
          : {};
        if (
          (stateKey === "pa_kpi_business_status_v1" || stateKey === "pa_kpi_business_tracking_status_v1") &&
          body.record &&
          typeof body.record === "object"
        ) {
          const check = await validateKpiBusinessStatusTransitionServer(
            cfg,
            stateKey,
            recordKey,
            prevObj[recordKey],
            body.record,
            body.actorId,
          );
          if (!check.ok) {
            return res.status(403).json({ ok: false, reason: "FORBIDDEN_KPI_BUSINESS_TRANSITION", error: check.error });
          }
        }
        const nextObj = { ...prevObj, [recordKey]: body.record };
        const up = await pgRest(cfg, "pa_kv_state?on_conflict=state_key", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({ state_key: stateKey, state_value: nextObj, updated_at: now }),
        });
        return res.status(200).json({ ok: up.ok, status: up.status, stateValue: nextObj });
      }

      if (kind === "kpi-business-status" && body.stateKey && body.recordKey && body.record) {
        const stateKey = String(body.stateKey);
        const recordKey = String(body.recordKey);
        const prevRes = await pgRest(cfg, `pa_kv_state?select=state_value&state_key=eq.${encodeURIComponent(stateKey)}&limit=1`);
        const prevRows = prevRes.ok ? await prevRes.json() : [];
        const prevObj =
          prevRows && prevRows[0] && typeof prevRows[0].state_value === "object" && !Array.isArray(prevRows[0].state_value)
            ? prevRows[0].state_value
            : {};
        const mergedRecord = { ...(prevObj[recordKey] || {}), ...body.record };
        const check = await validateKpiBusinessStatusTransitionServer(
          cfg,
          stateKey,
          recordKey,
          prevObj[recordKey],
          mergedRecord,
          body.actorId,
        );
        if (!check.ok) {
          return res.status(403).json({ ok: false, reason: "FORBIDDEN_KPI_BUSINESS_TRANSITION", error: check.error });
        }
        const nextObj = { ...prevObj, [recordKey]: mergedRecord };
        const up = await pgRest(cfg, "pa_kv_state?on_conflict=state_key", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({ state_key: stateKey, state_value: nextObj, updated_at: now }),
        });
        if (stateKey === "pa_kpi_business_status_v1" && Array.isArray(body.submittedSettingItems) && body.submittedSettingItems.length > 0) {
          const statusText = mergedRecord.approved
            ? "Validated"
            : mergedRecord.stage === "revision"
            ? "Revision"
            : mergedRecord.ap2Approved || mergedRecord.directorApproved
            ? "Approved by Approver"
            : mergedRecord.ap1Approved
            ? "Approved by Approver 1"
            : mergedRecord.checked
            ? "Checked by Checker"
            : mergedRecord.submitted
            ? "Submitted"
            : "Draft";
          await pgRest(cfg, "pa_kpi_business?on_conflict=id", {
            method: "POST",
            headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
            body: JSON.stringify({
              id: recordKey,
              period: "2026",
              items: body.submittedSettingItems,
              status: statusText,
              updated_at: now,
            }),
          });
        }
        if (body.audit && typeof body.audit === "object") {
          const a = body.audit;
          await pgRest(cfg, "pa_audit_trail", {
            method: "POST",
            headers: { Prefer: "return=minimal" },
            body: JSON.stringify({
              timestamp: String(a.timestamp ?? now.slice(0, 19).replace("T", " ")),
              user_id: String(a.userId ?? body.actorId ?? "SYSTEM"),
              user_name: String(a.userName ?? "System"),
              role: String(a.role ?? "Employee"),
              action: String(a.action ?? "Update"),
              module: String(a.module ?? "KPI Business"),
              sub_module: String(a.subModule ?? recordKey),
              description: String(a.description ?? ""),
              ip_address: "10.0.1.15",
              status: "Success",
            }),
          });
        }
        return res.status(200).json({ ok: up.ok, status: up.status, stateValue: nextObj, record: mergedRecord });
      }

      if (kind === "master-kpi-biz-history" && body.scopeKey && Array.isArray(body.entries)) {
        const scopeKey = String(body.scopeKey).trim();
        const incoming = body.entries.filter((e) => e && typeof e === "object" && e.id);
        const histKey = "pa_master_kpi_biz_history_v1";
        const prevRes = await pgRest(cfg, `pa_kv_state?select=state_value&state_key=eq.${histKey}&limit=1`);
        const prevRows = prevRes.ok ? await prevRes.json() : [];
        const prevMap =
          prevRows && prevRows[0] && typeof prevRows[0].state_value === "object" && !Array.isArray(prevRows[0].state_value)
            ? prevRows[0].state_value
            : {};
        const existingList = Array.isArray(prevMap[scopeKey]) ? prevMap[scopeKey] : [];
        const seenIds = new Set();
        const mergedScopeList = [];
        for (const item of [...incoming, ...existingList]) {
          if (!item || !item.id || seenIds.has(item.id)) continue;
          seenIds.add(item.id);
          mergedScopeList.push(item);
          if (mergedScopeList.length >= 500) break;
        }
        const nextAll = { ...prevMap, [scopeKey]: mergedScopeList };
        const [kvUp, catUp] = await Promise.all([
          pgRest(cfg, "pa_kv_state?on_conflict=state_key", {
            method: "POST",
            headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
            body: JSON.stringify({ state_key: histKey, state_value: nextAll, updated_at: now }),
          }),
          pgRest(cfg, "pa_master_catalogs?on_conflict=catalog_key", {
            method: "POST",
            headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
            body: JSON.stringify({ catalog_key: histKey, data: nextAll, updated_at: now }),
          }),
        ]);
        if (incoming.length > 0) {
          try {
            const sqlRows = incoming.map((e) => ({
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
            }));
            await pgRest(cfg, "pa_master_kpi_business_history?on_conflict=id", {
              method: "POST",
              headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
              body: JSON.stringify(sqlRows),
            });
          } catch {
            // Tabel relasional opsional bila migrasi SQL 20261126 belum dijalankan
          }
        }
        return res.status(200).json({ ok: kvUp.ok || catUp.ok, stateValue: nextAll });
      }

      if ((kind === "users-batch" || kind === "users-replace" || kind === "users-replace-unit") && Array.isArray(body.users)) {
        if (kind === "users-replace") {
          await pgRest(cfg, "pa_users?employee_id=neq.__NONE__", { method: "DELETE" });
          if (Array.isArray(body.resetKeys) && body.resetKeys.length > 0) {
            const cleanReset = body.resetKeys
              .map((k) => encodeURIComponent(String(k).trim()))
              .filter(Boolean)
              .join(",");
            if (cleanReset) {
              await pgRest(cfg, `pa_kv_state?state_key=in.(${cleanReset})`, { method: "DELETE" });
            }
          }
        } else if (kind === "users-replace-unit" && body.targetCompany) {
          const canonComp = canonicalizeUnitName(body.targetCompany);
          if (canonComp && canonComp !== "ALL") {
            const delFilter =
              canonComp === "PT RSUP ASD"
                ? `company=in.(${["PT RSUP ASD", "ASD", "RSUP ASD"].map((c) => encodeURIComponent(c)).join(",")})`
                : `company=eq.${encodeURIComponent(canonComp)}`;
            await pgRest(cfg, `pa_users?${delFilter}`, { method: "DELETE" });
            // Pastikan di sisi server juga hanya unit terpilih (canonComp) yang diganti, unit usaha lain di database tetap utuh
            const existingKvRes = await pgRest(cfg, "pa_kv_state?select=state_value&state_key=eq.pa_managed_users_v1");
            if (existingKvRes.ok) {
              const kvRows = await existingKvRes.json();
              const serverExisting = Array.isArray(kvRows) && kvRows[0] && Array.isArray(kvRows[0].state_value)
                ? kvRows[0].state_value
                : null;
              if (Array.isArray(serverExisting) && serverExisting.length > 0) {
                const preservedServerOtherUnits = serverExisting.filter(
                  (u) => u && canonicalizeUnitName(u.company) !== canonComp,
                );
                const incomingTargetUnitOnly = body.users
                  .filter((u) => u && canonicalizeUnitName(u.company || canonComp) === canonComp)
                  .map((u) => ({ ...u, company: canonComp }));
                body.users = [...preservedServerOtherUnits, ...incomingTargetUnitOnly];
              }
            }
          }
        }
        const validUsers = body.users.filter((u) => u && String(u.employeeId ?? u.employee_id ?? "").trim());
        if (validUsers.length > 0) {
          // Deduplikasi per employee_id khusus untuk tabel SQL pa_users (ON CONFLICT employee_id);
          // seluruh entri per (Unit Usaha, Reg No) disimpan lengkap pada pa_managed_users_v1 di bawah.
          const dedupMap = new Map();
          for (const u of validUsers) {
            const k = String(u.employeeId ?? u.employee_id ?? "").trim().toLowerCase();
            if (k) dedupMap.set(k, u);
          }
          const sqlUsers = Array.from(dedupMap.values());
          const fullRows = sqlUsers.map((u) => toPaUserRow(u, now, "full"));
          let up = await pgRest(cfg, "pa_users?on_conflict=employee_id", {
            method: "POST",
            headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
            body: JSON.stringify(fullRows),
          });
          if (!up.ok) {
            const preRows = sqlUsers.map((u) => toPaUserRow(u, now, "pre20261126"));
            up = await pgRest(cfg, "pa_users?on_conflict=employee_id", {
              method: "POST",
              headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
              body: JSON.stringify(preRows),
            });
          }
          if (!up.ok) {
            const legacyRows = sqlUsers.map((u) => toPaUserRow(u, now, "legacy"));
            up = await pgRest(cfg, "pa_users?on_conflict=employee_id", {
              method: "POST",
              headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
              body: JSON.stringify(legacyRows),
            });
          }
          if (!up.ok) {
            const minRows = sqlUsers.map((u) => toPaUserRow(u, now, "minimal"));
            up = await pgRest(cfg, "pa_users?on_conflict=employee_id", {
              method: "POST",
              headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
              body: JSON.stringify(minRows),
            });
          }
        }
        const kvUp = await pgRest(cfg, "pa_kv_state?on_conflict=state_key", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({ state_key: "pa_managed_users_v1", state_value: body.users, updated_at: now }),
        });
        return res.status(200).json({ ok: kvUp.ok, status: kvUp.status });
      }

      if (kind === "user-upsert" && body.user) {
        const prevEmpId = String(body.previousEmployeeId ?? "").trim();
        const nextEmpId = String(body.user.employeeId ?? body.user.employee_id ?? "").trim();
        if (prevEmpId && prevEmpId !== nextEmpId) {
          const prevComp = body.previousCompany ? canonicalizeUnitName(body.previousCompany) : "";
          const compFilter = prevComp ? `&company=eq.${encodeURIComponent(prevComp)}` : "";
          await pgRest(
            cfg,
            `pa_users?employee_id=eq.${encodeURIComponent(prevEmpId)}${compFilter}`,
            { method: "DELETE" },
          );
        }
        const fullRow = toPaUserRow(body.user, now, "full");
        let up = await pgRest(cfg, "pa_users?on_conflict=employee_id", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify(fullRow),
        });
        if (!up.ok) {
          const preRow = toPaUserRow(body.user, now, "pre20261126");
          up = await pgRest(cfg, "pa_users?on_conflict=employee_id", {
            method: "POST",
            headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
            body: JSON.stringify(preRow),
          });
        }
        if (!up.ok) {
          const legacyRow = toPaUserRow(body.user, now, "legacy");
          up = await pgRest(cfg, "pa_users?on_conflict=employee_id", {
            method: "POST",
            headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
            body: JSON.stringify(legacyRow),
          });
        }
        if (!up.ok) {
          const minRow = toPaUserRow(body.user, now, "minimal");
          up = await pgRest(cfg, "pa_users?on_conflict=employee_id", {
            method: "POST",
            headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
            body: JSON.stringify(minRow),
          });
        }
        // Sinkronkan juga ke pa_managed_users_v1 di pa_kv_state agar field baru tetap tersimpan meskipun migrasi SQL belum dijalankan
        try {
          const kvRes = await pgRest(cfg, "pa_kv_state?select=state_value&state_key=eq.pa_managed_users_v1&limit=1");
          if (kvRes.ok) {
            const kvRows = await kvRes.json();
            const existingList = Array.isArray(kvRows?.[0]?.state_value) ? kvRows[0].state_value : null;
            if (Array.isArray(existingList)) {
              const u = body.user;
              const targetId = String(u.id ?? "").trim();
              const targetUnit = canonicalizeUnitName(u.company ?? "").toLowerCase();
              const origUnit = canonicalizeUnitName(body.previousCompany || u.company || "").toLowerCase();
              const prevRegLow = String(body.previousRegNo ?? "").trim().toLowerCase();
              const nextRegLow = String(u.regNo ?? "").trim().toLowerCase();
              const matchFn = (it) => {
                if (!it || typeof it !== "object") return false;
                const itUnit = canonicalizeUnitName(it.company ?? "").toLowerCase();
                const itReg = String(it.regNo ?? "").trim().toLowerCase();
                if (targetId && String(it.id ?? "").trim() === targetId && itUnit === origUnit) return true;
                if (prevRegLow && itUnit === origUnit && itReg === prevRegLow) return true;
                if (nextRegLow && itUnit === targetUnit && itReg === nextRegLow) return true;
                if ((!nextRegLow || !itReg) && sameEmpServer(it.employeeId, nextEmpId) && itUnit === targetUnit) return true;
                return false;
              };
              const idIdx = targetId ? existingList.findIndex((it) => String(it?.id ?? "").trim() === targetId && canonicalizeUnitName(it?.company ?? "").toLowerCase() === origUnit) : -1;
              const fallbackMatches = existingList.map((it, idx) => matchFn(it) ? idx : -1).filter((idx) => idx >= 0);
              const firstIdx = idIdx >= 0 ? idIdx : fallbackMatches.length === 1 ? fallbackMatches[0] : -1;
              const nextList =
                firstIdx >= 0
                  ? existingList.map((it, idx) => (idx === firstIdx ? { ...it, ...u, id: String(u.id || it.id || "") } : it))
                  : fallbackMatches.length > 1 ? existingList : [...existingList, u];
              await pgRest(cfg, "pa_kv_state?on_conflict=state_key", {
                method: "POST",
                headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
                body: JSON.stringify({ state_key: "pa_managed_users_v1", state_value: nextList, updated_at: now }),
              });
            }
          }
        } catch {
          // ignore optional kv mirror failure
        }
        return res.status(200).json({ ok: up.ok, status: up.status });
      }

      if (kind === "user-delete" && body.employeeId) {
        const rawEmpId = String(body.employeeId).trim();
        const numMatch = rawEmpId.match(/^(?:EMP-?|E)(\d+)$/i)?.[1];
        const candidates = Array.from(
          new Set(
            [
              rawEmpId,
              numMatch ? `E${numMatch.padStart(3, "0")}` : "",
              numMatch ? `EMP-${numMatch.padStart(3, "0")}` : "",
            ].filter(Boolean),
          ),
        );
        const encodedIn = candidates.map((c) => encodeURIComponent(c)).join(",");
        const del = await pgRest(
          cfg,
          `pa_users?employee_id=in.(${encodedIn})`,
          { method: "DELETE" },
        );
        return res.status(200).json({ ok: del.ok, status: del.status });
      }

      if (kind === "year-end-verification" && body.state) {
        const period = String(body.period ?? "2026");
        const up = await pgRest(cfg, "pa_year_end_verifications?on_conflict=period", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            period,
            state: body.state,
            updated_at: now,
          }),
        });
        await pgRest(cfg, "pa_kv_state?on_conflict=state_key", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            state_key: "year_end_workflow_2026",
            state_value: body.state,
            updated_at: now,
          }),
        });
        if (body.audit && typeof body.audit === "object") {
          const a = body.audit;
          await pgRest(cfg, "pa_audit_trail", {
            method: "POST",
            headers: { Prefer: "return=minimal" },
            body: JSON.stringify({
              timestamp: String(a.timestamp ?? now.slice(0, 19).replace("T", " ")),
              user_id: String(a.userId ?? "SYSTEM"),
              user_name: String(a.userName ?? "System"),
              role: String(a.role ?? "HR ICF"),
              action: String(a.action ?? "Update"),
              module: String(a.module ?? "Calibration"),
              sub_module: String(a.subModule ?? "Year-End Verification"),
              description: String(a.description ?? ""),
              ip_address: "10.0.1.15",
              status: "Success",
            }),
          });
        }
        return res.status(200).json({ ok: up.ok, status: up.status });
      }

      if (kind === "interview-schedule" && body.schedule) {
        const s = body.schedule;
        const schedId = String(s.id ?? "").trim();
        const canonUnit = canonicalizeUnitName(s.companyUnit || "PT RSUP (Industry)");
        const up = await pgRest(cfg, "pa_interview_schedules?on_conflict=id", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            id: schedId,
            company_unit: canonUnit,
            added_users: Array.isArray(s.addedUsers) ? s.addedUsers : [],
            interviewers: Array.isArray(s.interviewers) ? s.interviewers : [],
            other_users: Array.isArray(s.otherUsers) ? s.otherUsers : [],
            scheduled_date: String(s.scheduledDate ?? ""),
            scheduled_time: String(s.scheduledTime ?? ""),
            location: String(s.location ?? ""),
            text_notifikasi: String(s.textNotifikasi ?? ""),
            text_lampiran: String(s.textLampiran ?? ""),
            status: String(s.status ?? "Scheduled"),
            updated_at: now,
          }),
        });
        // Gabungkan atomik berdasarkan id ke pa_interview_schedules_v1 di pa_kv_state agar metadata (attachments, addedUserIds, interviewerIds) utuh lintas perangkat
        let kvOk = false;
        if (schedId) {
          try {
            const prevRes = await pgRest(cfg, "pa_kv_state?select=state_value&state_key=eq.pa_interview_schedules_v1&limit=1");
            const prevRows = prevRes.ok ? await prevRes.json() : [];
            const prevList = Array.isArray(prevRows?.[0]?.state_value) ? prevRows[0].state_value : [];
            const normEntry = { ...s, id: schedId, companyUnit: canonUnit };
            const exists = prevList.some((x) => x && String(x.id) === schedId);
            const nextList = exists
              ? prevList.map((x) => (x && String(x.id) === schedId ? { ...x, ...normEntry } : x))
              : [normEntry, ...prevList];
            const kvUp = await pgRest(cfg, "pa_kv_state?on_conflict=state_key", {
              method: "POST",
              headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
              body: JSON.stringify({ state_key: "pa_interview_schedules_v1", state_value: nextList, updated_at: now }),
            });
            kvOk = kvUp.ok;
          } catch {
            kvOk = false;
          }
        }
        return res.status(200).json({ ok: up.ok || kvOk, status: up.status });
      }

      if (kind === "interview-schedule-delete" && body.scheduleId) {
        const schedId = String(body.scheduleId ?? "").trim();
        if (!schedId) {
          return res.status(400).json({ ok: false, error: "Missing scheduleId" });
        }
        const delSql = await pgRest(cfg, `pa_interview_schedules?id=eq.${encodeURIComponent(schedId)}`, {
          method: "DELETE",
        });
        let kvOk = false;
        try {
          const prevRes = await pgRest(cfg, "pa_kv_state?select=state_value&state_key=eq.pa_interview_schedules_v1&limit=1");
          const prevRows = prevRes.ok ? await prevRes.json() : [];
          const prevList = Array.isArray(prevRows?.[0]?.state_value) ? prevRows[0].state_value : [];
          const nextList = prevList.filter((x) => String(x?.id ?? "") !== schedId);
          const kvUp = await pgRest(cfg, "pa_kv_state?on_conflict=state_key", {
            method: "POST",
            headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
            body: JSON.stringify({ state_key: "pa_interview_schedules_v1", state_value: nextList, updated_at: now }),
          });
          const delIdsRes = await pgRest(cfg, "pa_kv_state?select=state_value&state_key=eq.pa_interview_schedules_deleted_ids_v1&limit=1");
          const delIdsRows = delIdsRes.ok ? await delIdsRes.json() : [];
          const prevDelIds = Array.isArray(delIdsRows?.[0]?.state_value) ? delIdsRows[0].state_value : [];
          const nextDelIds = Array.from(new Set([schedId, ...prevDelIds.map((id) => String(id ?? "")).filter(Boolean)])).slice(0, 500);
          await pgRest(cfg, "pa_kv_state?on_conflict=state_key", {
            method: "POST",
            headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
            body: JSON.stringify({ state_key: "pa_interview_schedules_deleted_ids_v1", state_value: nextDelIds, updated_at: now }),
          });
          kvOk = kvUp.ok;
        } catch {
          kvOk = false;
        }
        return res.status(200).json({ ok: delSql.ok || kvOk, status: delSql.status });
      }

      if (kind === "mi-clear-all") {
        await pgRest(cfg, "pa_interview_schedules?id=neq.__NONE__", { method: "DELETE" });
        await pgRest(cfg, "pa_interview_assessments?employee_id=neq.__NONE__", { method: "DELETE" });
        await pgRest(
          cfg,
          "pa_kv_state?state_key=in.(pa_interview_schedules_v1,pa_mi_supervisor_assessments_v1,pa_mi_penilai1_scores_v1,pa_mi_results_by_emp_v1)",
          { method: "DELETE" },
        );
        await pgRest(cfg, "pa_kv_state?on_conflict=state_key", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({ state_key: "pa_mi_cleared_2026_v1", state_value: true, updated_at: now }),
        });
        return res.status(200).json({ ok: true });
      }

      if (kind === "bod-personal-kpi-clear") {
        const rawIds = Array.isArray(body.employeeIds) ? body.employeeIds : [];
        const cleanIds = Array.from(new Set(rawIds.map((x) => String(x || "").trim()).filter(Boolean)));
        for (const empId of cleanIds) {
          const empEnc = encodeURIComponent(empId);
          await pgRest(cfg, `pa_kpi_settings?employee_id=eq.${empEnc}&tab=eq.personal`, { method: "DELETE" });
          await pgRest(cfg, `pa_workflow_documents?employee_id=eq.${empEnc}&module=eq.KPI&phase=eq.setting`, { method: "DELETE" });
        }
        if (body.nextByEmp && typeof body.nextByEmp === "object") {
          await pgRest(cfg, "pa_kv_state?on_conflict=state_key", {
            method: "POST",
            headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
            body: JSON.stringify({ state_key: "pa_kpi_setting_by_emp_v2", state_value: body.nextByEmp, updated_at: now }),
          });
        }
        if (Array.isArray(body.nextWorkflows)) {
          await pgRest(cfg, "pa_kv_state?on_conflict=state_key", {
            method: "POST",
            headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
            body: JSON.stringify({ state_key: "appraisal_workflow_v1", state_value: body.nextWorkflows, updated_at: now }),
          });
        }
        await pgRest(cfg, "pa_kv_state?on_conflict=state_key", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({ state_key: "pa_bod_personal_kpi_cleared_v1", state_value: true, updated_at: now }),
        });
        return res.status(200).json({ ok: true });
      }

      if (kind === "evidence-upsert" && body.evidence) {
        const ev = body.evidence;
        let finalUrl = String(ev.url ?? ev.public_url ?? "");
        const rawDataUrl = String(ev.dataUrl ?? "");
        const safeOwnerFolder = String(ev.employeeId || "EMP").replace(/[^a-zA-Z0-9._-]/g, "_");
        const storagePath = String(
          ev.storagePath ??
            `${ev.period || "2026"}/${String(ev.moduleType || "Evidence").replace(/\s+/g, "_")}/${safeOwnerFolder}/${ev.id}_${String(ev.fileName || "file").replace(/[^a-zA-Z0-9._-]/g, "_")}`,
        );
        if (rawDataUrl.startsWith("data:") && (!finalUrl || finalUrl.startsWith("data:"))) {
          try {
            const match = rawDataUrl.match(/^data:([^;]+);base64,(.+)$/);
            if (match) {
              const mime = match[1] || ev.mimeType || "application/octet-stream";
              const buf = Buffer.from(match[2], "base64");
              const uploadUrl = `${cfg.url}/storage/v1/object/pa-evidence/${storagePath}`;
              let stRes = await fetch(uploadUrl, {
                method: "POST",
                headers: {
                  apikey: cfg.key,
                  Authorization: `Bearer ${cfg.key}`,
                  "Content-Type": mime,
                  "x-upsert": "true",
                },
                body: buf,
              });
              if (!stRes.ok) {
                // Auto-create public bucket `pa-evidence` if missing, then retry once
                await fetch(`${cfg.url}/storage/v1/bucket`, {
                  method: "POST",
                  headers: {
                    apikey: cfg.key,
                    Authorization: `Bearer ${cfg.key}`,
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({ id: "pa-evidence", name: "pa-evidence", public: true }),
                });
                stRes = await fetch(uploadUrl, {
                  method: "POST",
                  headers: {
                    apikey: cfg.key,
                    Authorization: `Bearer ${cfg.key}`,
                    "Content-Type": mime,
                    "x-upsert": "true",
                  },
                  body: buf,
                });
              }
              if (stRes.ok) {
                finalUrl = `${cfg.url}/storage/v1/object/public/pa-evidence/${storagePath}`;
              } else if (!finalUrl) {
                finalUrl = rawDataUrl;
              }
            }
          } catch {
            if (!finalUrl && rawDataUrl) finalUrl = rawDataUrl;
          }
        }
        const up = await pgRest(cfg, "pa_evidence_files?on_conflict=id", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            id: String(ev.id),
            employee_id: String(ev.employeeId ?? ""),
            employee_name: String(ev.fullName ?? ev.employeeName ?? ""),
            company_unit: canonicalizeUnitName(ev.companyUnit || "PT RSUP (Industry)"),
            division: String(ev.division || "-"),
            department: String(ev.department || "-"),
            position: String(ev.position || "-"),
            module_type: String(ev.moduleType || "Evidence"),
            period: String(ev.period || "2026"),
            month: String(ev.month || "All"),
            kpi_name: String(ev.kpi ?? ev.kpiName ?? ""),
            file_name: String(ev.fileName || "attachment"),
            file_size: Number(ev.fileSize || 0),
            mime_type: String(ev.mimeType || "application/octet-stream"),
            storage_path: storagePath,
            public_url: finalUrl,
            approval_status: String(ev.approvalStatus || "Pending"),
            submitted_date: String(ev.submittedDate || now.slice(0, 10)),
          }),
        });
        return res.status(200).json({ ok: up.ok, status: up.status, url: finalUrl, id: String(ev.id) });
      }

      if (kind === "app-notification" && body.notification) {
        const n = body.notification;
        const targets = Array.isArray(n.employeeIds) ? n.employeeIds : [n.recipientId || n.employeeId].filter(Boolean);
        if (targets.length > 0) {
          const rows = targets.map((empId) => ({
            recipient_id: String(empId),
            employee_id: String(empId),
            module: String(n.module || "PA"),
            status: String(n.status || "Info"),
            message: String(n.message || ""),
            link: String(n.link || "/"),
            is_read: false,
          }));
          const ins = await pgRest(cfg, "pa_app_notifications", {
            method: "POST",
            headers: { Prefer: "return=minimal" },
            body: JSON.stringify(rows),
          });
          return res.status(200).json({ ok: ins.ok, status: ins.status });
        }
        return res.status(200).json({ ok: true });
      }

      if (kind === "evidence-delete" && body.evidenceId) {
        const del = await pgRest(
          cfg,
          `pa_evidence_files?id=eq.${encodeURIComponent(String(body.evidenceId).trim())}`,
          { method: "DELETE" },
        );
        return res.status(200).json({ ok: del.ok, status: del.status });
      }

      if (kind === "score-weights" && body.companyUnit) {
        const up = await pgRest(cfg, "pa_score_weights?on_conflict=company_unit", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            company_unit: String(body.companyUnit),
            weights: body.weights ?? {},
            updated_at: now,
          }),
        });
        return res.status(200).json({ ok: up.ok, status: up.status });
      }

      if (kind === "workflow-document" && body.doc) {
        const d = body.doc;
        const up = await pgRest(cfg, "pa_workflow_documents?on_conflict=doc_key", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            doc_key: String(d.key ?? ""),
            employee_id: String(d.employeeId ?? ""),
            unit_id: String(d.unitId ?? "IND"),
            module: String(d.module ?? ""),
            phase: String(d.phase ?? "measurement"),
            period: String(d.year ?? "2026"),
            status: String(d.status ?? "Pending"),
            version: Number(d.version ?? 1),
            payload: d.payload ?? d,
            updated_by: d.actorId ?? null,
            updated_at: now,
          }),
        });
        return res.status(200).json({ ok: up.ok, status: up.status });
      }

      if (kind === "workflow-delete" && Array.isArray(body.docKeys) && body.docKeys.length > 0) {
        const encodedKeys = body.docKeys
          .map((k) => encodeURIComponent(String(k).trim()))
          .filter(Boolean)
          .join(",");
        let delOk = true;
        if (encodedKeys) {
          const del = await pgRest(cfg, `pa_workflow_documents?doc_key=in.(${encodedKeys})`, {
            method: "DELETE",
          });
          delOk = del.ok;
        }
        // Reset status tabel modul terkait menjadi Draft / Unsubmitted menggunakan service_role
        if (Array.isArray(body.records)) {
          for (const rec of body.records) {
            if (!rec || !rec.employeeId) continue;
            const empEnc = encodeURIComponent(String(rec.employeeId).trim());
            const mod = String(rec.module || "");
            const phase = String(rec.phase || "measurement");
            if (mod === "KPI" && phase === "setting") {
              await pgRest(cfg, `pa_kpi_settings?employee_id=eq.${empEnc}&period=eq.2026`, {
                method: "PATCH",
                body: JSON.stringify({ status: "Draft", updated_at: now }),
              });
            } else if (mod === "SMART Goals") {
              await pgRest(cfg, `pa_smart_goals?employee_id=eq.${empEnc}&period=eq.2026`, {
                method: "PATCH",
                body: JSON.stringify({
                  status: phase === "setting" ? "Draft-Setting" : "Draft-Measurement",
                  approval_decisions: [],
                  updated_at: now,
                }),
              });
            } else if (mod === "Appraisal Form") {
              await pgRest(cfg, `pa_appraisal_forms?employee_id=eq.${empEnc}&period=eq.2026`, {
                method: "PATCH",
                body: JSON.stringify({ status: "Draft", approver_ratings: [], updated_at: now }),
              });
            } else if (mod === "Managerial Skill") {
              await pgRest(cfg, `pa_managerial_skills?employee_id=eq.${empEnc}&period=eq.2026`, {
                method: "PATCH",
                body: JSON.stringify({ status: "Draft", approver_ratings: [], updated_at: now }),
              });
            } else if (mod === "Project") {
              await pgRest(cfg, `pa_project_records?employee_id=eq.${empEnc}&period=eq.2026`, {
                method: "PATCH",
                body: JSON.stringify({ submitted: false, updated_at: now }),
              });
            }
          }
        }
        return res.status(200).json({ ok: delOk });
      }

      if (kind === "kpi-setting" && body.docKey) {
        const r = await pgRest(cfg, "pa_kpi_settings?on_conflict=doc_key", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            doc_key: String(body.docKey),
            employee_id: String(body.employeeId ?? "E002"),
            company_unit: String(body.companyUnit ?? "PT RSUP (Industry)"),
            tab: String(body.tab ?? "personal"),
            period: String(body.period ?? "2026"),
            items: body.items ?? [],
            status: String(body.status ?? "Submitted"),
            updated_at: now,
          }),
        });
        return res.status(200).json({ ok: r.ok });
      }

      if (kind === "kpi-tracking" && body.docKey) {
        const docKeyStr = String(body.docKey);
        if (docKeyStr.startsWith("business:") && body.actorId) {
          const ctx = await loadServerAuthContext(cfg);
          if (ctx.users.length > 0) {
            const rawScope = String(body.employeeId ?? "").trim();
            const scopeType = rawScope.startsWith("unit:") ? "unit" : "group";
            const scopeName = rawScope.replace(/^(?:group|unit):/, "");
            const workIds = resolveEffectiveIdentitiesServer(String(body.actorId), "measurement", "work", ctx);
            const isAdminOrHr = workIds.some((u) => u.role === "Administrator" || u.role === "HR Admin" || u.role === "HR ICF");
            const allowed = isAdminOrHr || workIds.some((u) => canIdentityCreateOrTrackScopeServer(u, scopeType, scopeName));
            if (!allowed) {
              return res.status(403).json({
                ok: false,
                reason: "FORBIDDEN_KPI_BUSINESS_SCOPE",
                error: `Aktor ${body.actorId} tidak memiliki akses Tracking pada ${scopeName}.`,
              });
            }
          }
        }
        const r = await pgRest(cfg, "pa_kpi_trackings?on_conflict=doc_key", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            doc_key: String(body.docKey),
            employee_id: String(body.employeeId ?? "E002"),
            period: String(body.period ?? "2026"),
            months: body.months ?? [],
            cells_map: body.cellsMap ?? {},
            monthly_notes: body.monthlyNotes ?? {},
            comments: body.comments ?? {},
            updated_at: now,
          }),
        });
        return res.status(200).json({ ok: r.ok });
      }

      if (kind === "kpi-business" && Array.isArray(body.items)) {
        const bizId = String(body.id ?? "corporate-2026");
        if (body.actorId) {
          const ctx = await loadServerAuthContext(cfg);
          if (ctx.users.length > 0) {
            const { scopeType, scopeName } = parseSettingScopeKeyServer(bizId);
            const workIds = resolveEffectiveIdentitiesServer(String(body.actorId), "setting", "work", ctx);
            const isAdminOrHr = workIds.some((u) => u.role === "Administrator" || u.role === "HR Admin" || u.role === "HR ICF");
            const allowed = isAdminOrHr || workIds.some((u) => canIdentityCreateOrTrackScopeServer(u, scopeType, scopeName));
            if (!allowed) {
              return res.status(403).json({
                ok: false,
                reason: "FORBIDDEN_KPI_BUSINESS_SCOPE",
                error: `Aktor ${body.actorId} tidak memiliki akses KPI Business pada ${scopeName}.`,
              });
            }
          }
        }
        const r = await pgRest(cfg, "pa_kpi_business?on_conflict=id", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            id: bizId,
            period: String(body.period ?? "2026"),
            items: body.items ?? [],
            status: String(body.status ?? "Submitted"),
            updated_at: now,
          }),
        });
        return res.status(200).json({ ok: r.ok });
      }

      if (kind === "master-catalog" && body.catalogKey) {
        const catalogKey = String(body.catalogKey);
        const [catUp, kvUp] = await Promise.all([
          pgRest(cfg, "pa_master_catalogs?on_conflict=catalog_key", {
            method: "POST",
            headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
            body: JSON.stringify({
              catalog_key: catalogKey,
              data: body.data ?? {},
              updated_at: now,
            }),
          }),
          pgRest(cfg, "pa_kv_state?on_conflict=state_key", {
            method: "POST",
            headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
            body: JSON.stringify({
              state_key: catalogKey,
              state_value: body.data ?? {},
              updated_at: now,
            }),
          }),
        ]);
        return res.status(200).json({ ok: catUp.ok || kvUp.ok });
      }

      if (kind === "calibration-setting" && body.unitId) {
        const calUp = await pgRest(cfg, "pa_calibration_settings?on_conflict=unit_id", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            unit_id: String(body.unitId),
            unit_name: String(body.unitName ?? body.unitId),
            data: body.data ?? {},
            updated_at: now,
          }),
        });
        return res.status(200).json({ ok: calUp.ok });
      }

      if (kind === "smart-goals") {
        const r = await pgRest(cfg, "pa_smart_goals?on_conflict=employee_id,period", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            employee_id: String(body.employeeId ?? "E002"),
            period: String(body.period ?? "2026"),
            goals: body.goals ?? [],
            checkin_entries: body.checkinEntries ?? [],
            approval_decisions: body.approvalDecisions ?? [],
            status: String(body.status ?? "Submitted"),
            updated_at: now,
          }),
        });
        return res.status(200).json({ ok: r.ok });
      }

      if (kind === "appraisal-form") {
        const r = await pgRest(cfg, "pa_appraisal_forms?on_conflict=employee_id,period", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            employee_id: String(body.employeeId ?? "E002"),
            period: String(body.period ?? "2026"),
            self_ratings: body.selfRatings ?? null,
            approver_ratings: body.approverRatings ?? [],
            status: String(body.status ?? "Submitted"),
            updated_at: now,
          }),
        });
        return res.status(200).json({ ok: r.ok });
      }

      if (kind === "managerial-skill") {
        const r = await pgRest(cfg, "pa_managerial_skills?on_conflict=employee_id,period", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            employee_id: String(body.employeeId ?? "E002"),
            period: String(body.period ?? "2026"),
            self_ratings: body.selfRatings ?? null,
            approver_ratings: body.approverRatings ?? [],
            status: String(body.status ?? "Submitted"),
            updated_at: now,
          }),
        });
        return res.status(200).json({ ok: r.ok });
      }

      if (kind === "project-records" && body.employeeId) {
        const r = await pgRest(cfg, "pa_project_records?on_conflict=employee_id,period", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            employee_id: String(body.employeeId),
            period: String(body.period ?? "2026"),
            file_name: String(body.fileName ?? "Project_ICF_2026.xlsx"),
            submitted: Boolean(body.submitted ?? true),
            submitted_date: String(body.submittedDate ?? now.slice(0, 10)),
            rows: body.rows ?? [],
            updated_at: now,
          }),
        });
        return res.status(200).json({ ok: r.ok });
      }

      if (kind === "rca-submission" && body.submission) {
        const sub = body.submission;
        const empKey = String(sub.employeeId ?? "E002").trim();
        const rawDocKey = String(sub.key ?? sub.id ?? "");
        const scopedDocKey =
          empKey && rawDocKey && !rawDocKey.startsWith(`${empKey}::`)
            ? `${empKey}::${rawDocKey}`
            : rawDocKey;
        const r = await pgRest(cfg, "pa_rca_submissions?on_conflict=doc_key", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            doc_key: scopedDocKey,
            employee_id: empKey || "E002",
            period: String(sub.year ?? "2026"),
            kpi_indicator: String(sub.kpiIndicator ?? ""),
            periode: String(sub.periode ?? ""),
            submission: sub,
            approval_decisions: body.approvalDecisions ?? [],
            updated_at: now,
          }),
        });
        return res.status(200).json({ ok: r.ok });
      }

      if (kind === "open-lock" && body.request) {
        const reqObj = body.request;
        const r = await pgRest(cfg, "pa_open_lock_requests?on_conflict=id", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            id: String(reqObj.id),
            employee_id: String(reqObj.employeeId ?? "E002"),
            employee_name: String(reqObj.employeeName ?? ""),
            company_unit: String(reqObj.companyUnit ?? "PT RSUP (Industry)"),
            divisi: String(reqObj.divisi ?? ""),
            departemen: String(reqObj.departemen ?? ""),
            bagian: String(reqObj.bagian ?? ""),
            posisi: String(reqObj.posisi ?? ""),
            module: String(reqObj.module ?? "KPI Tracking"),
            period: String(reqObj.period ?? "2026"),
            original_deadline: String(reqObj.originalDeadline ?? "2026-06-30"),
            submitted_at: String(reqObj.submittedAt ?? now.slice(0, 10)),
            reason: String(reqObj.reason ?? ""),
            status: String(reqObj.status ?? "pending"),
            approved_until: reqObj.approvedUntil ?? null,
            approved_at: reqObj.approvedAt ?? null,
            approval_note: reqObj.approvalNote ?? null,
            rejected_at: reqObj.rejectedAt ?? null,
            decided_by: reqObj.decidedBy ?? null,
            updated_at: now,
          }),
        });
        return res.status(200).json({ ok: r.ok });
      }

      if (kind === "module-window" && body.window) {
        const w = body.window;
        const r = await pgRest(cfg, "pa_module_windows?on_conflict=unit_id,module_id,period", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            unit_id: String(w.unitId ?? "ALL"),
            module_id: String(w.moduleId ?? ""),
            period: String(w.period ?? "2026"),
            active: Boolean(w.active),
            start_date: String(w.startDate ?? ""),
            end_date: String(w.endDate ?? ""),
            extra: w.extra ?? {},
            updated_by: w.updatedBy ?? null,
            updated_at: now,
          }),
        });
        return res.status(200).json({ ok: r.ok });
      }

      return res.status(200).json({ ok: false, reason: "UNHANDLED_KIND" });
    }

    return res.status(405).json({ ok: false });
  } catch (err) {
    return res.status(200).json({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}
