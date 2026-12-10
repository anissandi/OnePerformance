import fs from "node:fs";
import path from "node:path";

const ROOT = "src/app";
const EXT = new Set([".ts", ".tsx"]);
const STOP = [
  " yang ", " tidak ", " belum ", " sudah ", " untuk ", " dengan ", " dari ", " pada ",
  " akan ", " atau ", " jika ", " maka ", " dan ", " ini ", " itu ", " dapat ", " harus ",
  " silakan ", " wajib ", " pilih ", " tambah ", " hapus ", " simpan ", " batal ", " kirim ",
  " kembali ", " cari ", " semua ", " jumlah ", " nilai ", " bobot ", " capaian ", " selesai ",
  " menunggu ", " diterima ", " ditolak ", " revisi ", " aktif ", " karyawan ", " penilaian ",
  " pengajuan ", " persetujuan ", " divisi ", " departemen ", " bagian ", " jabatan ",
];
// Data/entitas yang TIDAK boleh dilaporkan (lihat §3.2)
const DATA = /(RSUP|PT |RSTM|GHS|ASD|PSJ|PSG|PSKE|Sambu|Divisi |Departemen |Bagian |Kepala |Mandor|Grouping)/;

const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (EXT.has(path.extname(e.name)) && !e.name.includes(".test.")) files.push(p);
  }
})(ROOT);

const re = /"((?:[^"\\\n]|\\.){3,120})"|'((?:[^'\\\n]|\\.){3,120})'|`((?:[^`\\\n]|\\.){3,120})`|>\s*([^<>{}\n]{3,120}?)\s*</g;
let total = 0;

for (const file of files) {
  const lines = fs.readFileSync(file, "utf8").split("\n");
  const hits = [];
  lines.forEach((raw, i) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(raw)) return;          // komentar: abaikan
    for (const m of raw.matchAll(re)) {
      const s = (m[1] || m[2] || m[3] || m[4] || "").trim();
      if (!s || s.length < 3 || s.length > 120) continue;
      if (DATA.test(s)) continue;                        // data/entitas: abaikan
      const lo = ` ${s.toLowerCase()} `;
      if (!STOP.some((w) => lo.includes(w))) continue;
      hits.push(`  L${i + 1}: ${s}`);
    }
  });
  if (hits.length) {
    total += hits.length;
    console.log(`\n${file} (${hits.length})`);
    console.log(hits.slice(0, 25).join("\n"));
    if (hits.length > 25) console.log(`  ... dan ${hits.length - 25} lainnya`);
  }
}
console.log(`\n=== TOTAL kandidat tersisa: ${total} ===`);
