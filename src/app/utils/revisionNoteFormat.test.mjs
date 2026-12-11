import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("./revisionNoteFormat.ts", import.meta.url), "utf8");
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const format = await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);

const legacy = "1. Catatan lama\n2. Angka < 10 & teks biasa";
assert.equal(format.revisionNotePlainText(legacy), legacy);
assert.equal(format.revisionNoteToHtml(legacy), "1. Catatan lama<br>2. Angka &lt; 10 &amp; teks biasa");
assert.equal(format.nextRevisionListPrefix("", "number"), "1. ");
assert.equal(format.nextRevisionListPrefix("1. Induk\n", "letter"), "1a. ");
assert.equal(format.nextRevisionListPrefix("1. Induk\n1a. Anak\n", "letter"), "1b. ");
assert.equal(format.nextRevisionListPrefix("1. Induk\n1a. Anak\n1b. Anak\n", "number"), "2. ");
assert.equal(format.nextRevisionListPrefix("2. Induk\n2a. Anak\n2b. Anak\n", "bullet"), "• ");

// Small DOM fixture: exercise the allowlist and escaped text without executing HTML.
globalThis.Node = { TEXT_NODE: 3, ELEMENT_NODE: 1 };
const text = (value) => ({ nodeType: 3, textContent: value });
const element = (tag, children = [], options = {}) => ({
  nodeType: 1, tagName: tag.toUpperCase(), childNodes: children, children: children.filter((node) => node.nodeType === 1),
  style: { color: "", backgroundColor: "", fontWeight: "", fontStyle: "", textDecoration: "", textDecorationLine: "", ...options.style },
  getAttribute: (name) => options.attributes?.[name] ?? null,
});
globalThis.DOMParser = class {
  parseFromString(html) {
    const children = [
      element("b", [text("Penting")]),
      element("span", [text(" <aman>")], { style: { color: "rgb(185, 28, 28)", backgroundColor: "rgb(254, 240, 138)" } }),
    ];
    if (html.includes("<script")) children.push(element("script", [text("berbahaya")]));
    return { body: { childNodes: children } };
  }
};

const safe = format.sanitizeRevisionHtml('<b onclick="x()">Penting</b><span> <aman></span><script>berbahaya</script>');
assert.equal(safe, '<b>Penting</b><span style="color:#b91c1c;background-color:#fef08a"> &lt;aman&gt;</span>');
assert.ok(!safe.includes("script") && !safe.includes("onclick"));
assert.equal(format.revisionNoteFromHtml("<b>Penting</b>"), format.REVISION_RICH_PREFIX + safe);
assert.equal(format.revisionNotePlainText(format.REVISION_RICH_PREFIX + safe), "Penting <aman>");
console.log("REVISION NOTE LEGACY AND FORMAT ALLOWLIST TESTS PASSED");
