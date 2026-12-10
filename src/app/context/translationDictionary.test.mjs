import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("./LangContext.tsx", import.meta.url), "utf8");
const file = ts.createSourceFile("LangContext.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
let dictionary;
function visit(node) {
  if (ts.isVariableDeclaration(node) && node.name.getText(file) === "ID_DICT") {
    dictionary = node.initializer;
  }
  ts.forEachChild(node, visit);
}
visit(file);
assert.ok(dictionary && ts.isObjectLiteralExpression(dictionary));
const entries = new Map();
for (const property of dictionary.properties) {
  if (!ts.isPropertyAssignment(property) || !ts.isStringLiteral(property.name)) continue;
  const key = property.name.text;
  assert.equal(entries.has(key), false, `Duplicate translation key: ${key}`);
  assert.ok(ts.isStringLiteral(property.initializer), `Non-string translation: ${key}`);
  entries.set(key, property.initializer.text);
}
for (const [en, id] of [
  ["Employees In Progress", "Karyawan Dalam Proses Penilaian"],
  ["Employees Not Started", "Karyawan Belum Memulai Penilaian"],
  ["All Sections", "Semua Bagian"],
  ["Save Changes", "Simpan Perubahan"],
  ["Search ID, name, position, unit...", "Cari ID, nama, jabatan, unit..."],
]) {
  assert.equal(entries.get(en), id);
}
console.log("Translation dictionary tests passed");
