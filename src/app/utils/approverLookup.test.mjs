import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("./approverLookup.ts", import.meta.url), "utf8");
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { findApproverCandidates, safeApproverReference, matchingApproverReferences } = await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);
const users = [
  { id: "a", regNo: "100", employeeId: "EMP-101", name: "Satu" },
  { id: "b", regNo: "100", employeeId: "EMP-102", name: "Dua" },
  { id: "c", regNo: "300", employeeId: "EMP-103", name: "Tiga" },
];
assert.deepEqual(findApproverCandidates(users, " 100 ").map((user) => user.id), ["a", "b"]);
assert.equal(safeApproverReference(users, users[0], "100"), "EMP-101");
assert.equal(safeApproverReference(users, users[1], "100"), "EMP-102");
assert.equal(safeApproverReference(users, users[2], "300"), "300");
assert.deepEqual(matchingApproverReferences(users, "E0101").map((user) => user.id), ["a"]);
const duplicateIds = [...users, { id: "d", regNo: "400", employeeId: "E00101", name: "Empat" }];
assert.equal(safeApproverReference(duplicateIds, users[0], "100"), null);
const idAsAnotherReg = [...users, { id: "d", regNo: "EMP-102", employeeId: "EMP-104", name: "Empat" }];
assert.equal(safeApproverReference(idAsAnotherReg, users[1], "100"), null);
console.log("APPROVER LOOKUP AND AMBIGUOUS IDENTITY TESTS PASSED");
