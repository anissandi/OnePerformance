/** Minimal identity fields shared with the existing approver matching rules. */
export interface ApproverLookupUser {
  id: string;
  regNo?: string;
  employeeId: string;
  name: string;
}

const clean = (value?: string | null) => String(value ?? "").trim().toLowerCase();
const employeeKey = (value: string) => {
  const raw = clean(value).replace(/^emp-mi-/, "");
  const match = raw.match(/^(?:emp-?|e)0*(\d+)$/i);
  return match ? `emp-${match[1]}` : raw;
};
export function sameApproverEmployeeIdentity(first: string, second: string): boolean {
  return Boolean(clean(first) && clean(second) && employeeKey(first) === employeeKey(second));
}

/** Conservative union of frontend and backend matching, including legacy name references. */
export function matchingApproverReferences<T extends ApproverLookupUser>(users: T[], reference: string): T[] {
  const ref = clean(reference);
  if (!ref) return [];
  return users.filter((user) => {
    const emp = clean(user.employeeId);
    return clean(user.regNo) === ref || emp === ref || clean(user.name) === ref ||
      (/^(?:emp-?|e)\d+$/i.test(ref) && /^(?:emp-?|e)\d+$/i.test(emp) && employeeKey(ref) === employeeKey(emp));
  });
}

export function findApproverCandidates<T extends ApproverLookupUser>(users: T[], input: string): T[] {
  const ref = clean(input);
  if (!ref) return [];
  const byRegNo = users.filter((user) => clean(user.regNo) === ref);
  return byRegNo.length ? byRegNo : matchingApproverReferences(users, input);
}

/** Never choose a reference that can authorize a different account on an existing backend. */
export function safeApproverReference<T extends ApproverLookupUser>(users: T[], user: T, preferredRef: string): string | null {
  const emp = String(user.employeeId ?? "").trim();
  if (!emp || users.filter((candidate) => employeeKey(candidate.employeeId) === employeeKey(emp)).length !== 1) return null;
  for (const reference of [preferredRef, emp]) {
    const ref = String(reference ?? "").trim();
    const matches = matchingApproverReferences(users, ref);
    if (ref && matches.length === 1 && matches[0] === user) return ref;
  }
  return null;
}
