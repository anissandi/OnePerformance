// Koreksi label navigasi dari dokumen yang diberikan pengguna; tidak mengubah data menu.
const INDONESIAN_LABELS: Record<string, string> = {
  "Appraisal Analytics": "Analitik Penilaian Kinerja",
  "My Profile": "Profil Saya",
  "Approvals": "Persetujuan",
  "KPI Business": "KPI Bisnis",
  "Performance Appraisal Measurement": "Performance Appraisal Measurement",
  "Performance Appraisal Setting": "Performance Appraisal Setting",
  "Open Lock": "Terbuka Lock",
  "Performance Appraisal Monitoring": "Pemantauan Penilaian Kinerja",
  "KPI": "KPI",
  "SMART Goals": "SMART Goals",
  "Appraisal Form": "Asesmen Kompetensi Kerja",
  "Managerial Skill": "Kompetensi Manajerial",
  "Project Outside Job Scope": "Proyek di Luar Lingkup Pekerjaan",
  "Management Interview": "Wawancara Manajemen",
  "Performance Appraisal Summary": "Ringkasan Penilaian Kinerja",
  "Calibration": "Kalibrasi",
  "Setting": "Pengaturan",
  "Verification": "Verifikasi",
  "Adjustment": "Penyesuaian",
  "Evidence": "Bukti",
  "KPI Tracking": "Pemantauan KPI",
  "RCA": "Analisis Akar Masalah (RCA)",
  "PA Cycle History": "PA Cycle Riwayat",
  "User Guide": "Panduan Pengguna",
  "Master": "Data Induk",
  "Company": "Perusahaan",
  "Scores Setting": "Scores Pengaturan",
  "Module Activation": "Aktivasi Modul",
  "Cycle Management": "Manajemen Siklus",
  "Approval Management": "Persetujuan Management",
  "User Management": "Manajemen Pengguna",
  "Access Management": "Manajemen Akses",
  "Menu Management": "Manajemen Menu",
  "Login Management": "Manajemen Login",
  "Data Sync": "Data Sync",
  "Audit Trail": "Jejak Audit",
  "Dashboard": "Dasbor",
  "My Performance Appraisal": "Penilaian Kinerja Saya",
  "Inter-Department Feedback": "Umpan Balik Antar-Departemen",
  "RCA (Root Cause Analysis)": "Analisis Akar Masalah (RCA)",
  "Team Performance": "Kinerja Tim",
  "Delegation": "Delegasi",
  "Notification Management": "Manajemen Notifikasi",
  "Archive": "Arsip",
  "Setting (SOY)": "Pengaturan (Awal Tahun)",
  "Adjustment (EOY)": "Penyesuaian (Akhir Tahun)",
  "Form Help & Feedback": "Form Bantuan & Umpan Balik",
  "Follow-Up Feedback": "Follow-Up Umpan Balik",
  "Help & Feedback": "Bantuan & Umpan Balik",
  "Management Override": "Penyesuaian oleh Manajemen",
};

export function translateSidebarLabel(label: string, language: "EN" | "ID", toPath?: string): string {
  if (language !== "ID") return label;
  const cleanPath = String(toPath ?? "").trim();
  if (cleanPath && /\/setting\/kpi(?:$|\/|\?)/i.test(cleanPath) && label === "KPI") {
    return "Pengaturan KPI";
  }
  if (cleanPath && /\/(?:measurement|monitoring)\/managerial-skill(?:$|\/|\?)/i.test(cleanPath) && label === "Managerial Skill") {
    return "Asesmen Kompetensi Manajerial";
  }
  return INDONESIAN_LABELS[label] ?? label;
}
