# Batch Update V5 Checklist — Summary, Management Interview, KPI Setting (Upload Target & KPI Sub), dan Terjemahan ID

Dokumen pelacak eksekusi seluruh poin permintaan sebelum dan selama implementasi, mematuhi **Zero-Data-Loss Rule #4** (`AGENTS.md`).

## 1. SUMMARY (`/summary`)
- [x] Rename grup kolom `Final Score` menjadi `Score & Grade` pada tabel `Employee Appraisal Results` (beserta laporan Excel).
- [x] Tambahkan dot kuning lembut kecil di atas nilai score pada kolom `SMART Goals`, `Appraisal Form`, `Project`, `Managerial Skill`, dan `Mgmt Interview` apabila modul tersebut memiliki score namun belum *full approved* / belum selesai seluruh penilai, lengkap dengan tooltip `"On Progress Approving/Assessing"` saat disorot kursor.
- [x] Tambahkan kolom `Dept Feedback` tepat setelah kolom `Project` yang menampilkan status modul `Inter-Departement Feedback` dengan tag warna lembut proporsional:
  - `Unsubmitted` (belum mengirim nominasi)
  - `Nominating` (sudah mengirim nominasi, belum mendapat feedback)
  - `Evaluating` (sudah mendapat feedback, belum submit summary ke approver)
  - `Summarize` (sudah submit ke approver, menunggu tindak lanjut approver lengkap)
  - `Done` (sudah mendapat tindak lanjut dari semua approver yang dipersyaratkan)

## 2. MANAGEMENT INTERVIEW (`/calibration/management-interview` & `/approvals/management-interview`)
- [x] Auto-update tabel `Daftar Jadwal Interview` saat klik `Kirim Jadwal` disertai indikator loading hingga penyimpanan jadwal terkonfirmasi ke tabel & backend.
- [x] Pastikan tombol aksi `Edit`, `Cancel`, dan `View` serta kolom `Status` berfungsi dan ter-update akurat; pada modal/drawer `View`, tambahkan paling bawah `Schedule by` (`{{nama user yang menjadwalkan}}`) dan `Create date` (`{{DD/MM/YYYY | HH:MM}}`).
- [x] Dukungan multi-interviewer berurutan (`A1`, `A2`, dst.):
  - Yang melakukan `Assess` sesuai daftar yang dipilih di field `Interviewer` secara berurutan (`A1` terlebih dahulu, dilanjutkan `A2`, dst.).
  - `A2` dan seterusnya dapat melihat `History Assess` dari interviewer sebelumnya di modal penilaian.
  - Skor akhir peserta mengambil rata-rata dari seluruh interviewer yang menilai lalu dikalikan bobot modul `Management Interview`.
  - Pada tabel schedule kolom `Interviewer`, tampilkan nama user beserta urutannya, contoh: `GM IND (A1); DirectorOps (A2)`.

## 3. KPI SETTING & KPI TRACKING (`/setting/kpi` & `/measurement/kpi-tracking`)
- [x] Baris KPI dari `Upload Excel`:
  - Pada kolom `Target` di tabel `/setting/kpi`, tampilkan button icon `Edit` (menggantikan angka target) dan beri mark kuning lembut pada baris yang belum disesuaikan.
  - Klik button icon `Edit` membuka modal `Sub Section` sesuai section baris tersebut, langsung mengarahkan scroll ke field `Periode Tracking`, memberi mark kuning lembut dari `Baseline {{tahun}}` sampai `Target {{tahun}}`, serta menampilkan info referensi nilai target dari file Excel.
  - Jika masih ada baris hasil upload Excel yang belum disesuaikan saat klik `Submit KPI`, blokir submit dan tampilkan info pada tombol `Submit KPI` bahwa wajib penyesuaian target untuk tracking bulanan (beserta penanda baris KPI terkait).
- [x] Fitur ceklist `"KPI Sub"` pada Add New / Edit KPI drawer/modal:
  - Tempatkan ceklist `KPI Sub` di samping field `Periode Tracking` dalam 1 baris (panjang `Periode Tracking` diperkecil proporsional).
  - Jika diceklist: `Monthly Target` tunggal disembunyikan, muncul field `Jumlah KPI Sub` (`1–5`).
  - Sesuai jumlah yang dipilih (mis. `2`), tampilkan berulang field `Target:` diikuti input teks bebas nama KPI Sub (contoh `Target: Biaya Listrik`) dan tepat di bawahnya `Monthly Target` untuk KPI Sub tersebut.
  - Di bawah `Monthly Target` sub terakhir, tampilkan field `Target {{tahun}}` yang dapat diedit, wajib persentase (`%`), dengan nilai default `100%`.
  - Sesuaikan tampilan & formula di `KPI Tracking`, `RCA`, dan halaman `Approver` (`KPITableView`, `SettingApprovalDrawer`, `HRSettingKPIPage`): tampilkan baris input aktual `{{nama KPI Sub}}`, `Target {{nama KPI Sub}}` terkunci, `% Pencapaian {{nama KPI Sub}} (auto)` dengan tag `RCA` bila `< 100%` (klik RCA otomatis menarik data KPI Sub terkait), serta `% Pencapaian Total (auto)` sebagai rata-rata pencapaian seluruh sub.

## 4. RENAME MENU / SUB MENU & ANALYTICS DALAM MODE TRANSLATE ID
- [x] `Performance Appraisal Pengaturan` -> `Performance Appraisal Setting`
- [x] `Pengukuran Penilaian Kinerja` -> `Performance Appraisal Measurement`
- [x] `Performance Appraisal Ringkasan` -> `Ringkasan Penilaian Kinerja`
- [x] `Help & Umpan Balik` / `Hep & Umpan Balik` -> `Bantuan & Umpan Balik`
- [x] Sub menu `Kompetensi Manajerial` -> `Asesmen Kompetensi Manajerial` pada `/measurement/managerial-skill` & `/monitoring/managerial-skill`
- [x] Sub menu `KPI` -> `Pengaturan KPI` pada `/setting/kpi`
- [x] Pada menu `Analitik Penilaian Kinerja`:
  - Card `Sedang Berlangsung` -> `Dalam Proses`
  - `PA Cycle Timeline` -> `Jadwal Pelaksanaan Penilaian Kinerja`
  - `Multi-Module Breakdown & Division Scores` -> `Rincian Multi-Modul & Skor Divisi`
  - `Approval Tracking & Bottleneck` -> `Pelacakan Persetujuan & Hambatan`
  - `Score / Grade Distribution` -> `Distribusi Skor / Nilai`
  - `Module Completion Overview` -> `Gambaran Umum Penyelesaian Modul`
