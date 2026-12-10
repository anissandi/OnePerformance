# Batch Update V5 Checklist — Summary, Management Interview, KPI Setting (Upload Target & KPI Sub), dan Terjemahan ID

## KPI Ratio Positive & Negative News
- [x] Tambahkan tipe rasio berita eksplisit (`ratioType: "news"`), input Actual satu field dan penyimpanan numerator/denominator asli (`__pos` / `__neg`) tanpa mengubah KPI rasio lama.
- [x] Validasi bilangan bulat non-negatif dan penyebut positif; hitung skor bulanan serta skor kumulatif dari total komponen bulan yang terisi.
- [x] Verifikasi alur setting, tracking, approval, RCA, ringkasan, Excel dan persistensi backend (`pa_kpi_achievement_ratios_v1` + `cells_map`).

## KPI Tracking — Formula Nilai Akhir
- [x] Total dan Achievement memakai snapshot bulan submitted aktif terbaru secara kronologis; draft revisi tidak mengubah nilai hingga disubmit ulang.
- [x] Integrasi submit snapshot (`pa_kpi_tracking_submitted_snapshots_v1` + `submittedCellsByMonth`) pada personal/business, approval (`KPITableView`), summary (`evaluateEmployeeKPITracking`), dan export; pertahankan transaksi serta riwayat lama.

## Formula KPI Indicator Mode Warna
- [x] Terapkan lima warna Emas/Hijau/Biru/Merah/Hitam, skor proporsional desimal, tampilan warna dan nilai kosong/invalid tanpa menghapus data lama.
- [x] Verifikasi seluruh jalur tracking, approval, RCA, summary, export dan penyimpanan desimal backend berversi (`pa_kpi_achievement_ratios_v1`).

## Formula Stabilize ±5%
- [x] Implementasikan toleransi relatif 5% untuk target tunggal, skor desimal presisi penuh, nilai kosong, dan RCA yang konsisten; pertahankan target rentang lama serta data dan riwayat transaksi.
- [x] Verifikasi tampilan tracking, approver, ringkasan, export, perhitungan tahunan dan integrasi penyimpanan desimal (`pa_kpi_achievement_ratios_v1`).

## Managerial Skill dan Appraisal Form — evaluasi atasan
- [x] Tampilkan nilai Approver 1 dan 2 pada tabel Managerial Skill berdasarkan penilaian tersimpan; pada mode ID gunakan label Evaluasi Atasan 1 dan 2 di kedua modul dan tampilan approver.

## KPI Tracking — edit per bulan
- [x] Semua bulan draft yang belum disubmit dapat diedit; bulan submitted, dalam approval, atau approved tetap terkunci kecuali melalui edit request yang disetujui. Pertahankan data dan alur revisi yang ada.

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

## 5. REFINEMENT LANJUTAN V5.1 (SUB KPI, VALIDASI UPLOAD EXCEL, MANAGEMENT INTERVIEW DELETE, DATA SYNC & USER MANAGEMENT)
- [x] **Management Interview — Hapus Jadwal Cancelled**:
  - Setelah jadwal berstatus `Cancelled`, tampilkan tombol ikon tong sampah (`Delete`) dengan konfirmasi dua langkah yang menghapus hanya jadwal tersebut secara aman dari state lokal, tabel SQL `pa_interview_schedules`, dan KV `pa_interview_schedules_v1` (`interview-schedule-delete`) tanpa menyentuh jadwal lainnya.
- [x] **Data Sync (`/hr/settings/data-sync`) — Kolom ID Kary AP1 & ID Kary AP2**:
  - Ubah header file Download Excel Data Karyawan dari `Reg No AP1` / `Reg No AP2` menjadi `ID Kary AP1` / `ID Kary AP2` yang berisi `employeeId` approver (dengan fallback aman), tetap menyertakan `Nama AP1` & `Nama AP2`, serta mendukung kompatibilitas penuh saat Import Excel baik untuk kolom `ID Kary AP1` / `ID Kary AP2` maupun `Reg No AP1` / `Reg No AP2`.
- [x] **User Management (`/hr/settings/user-management`) — Kolom Jabatan, AP1, AP2**:
  - Tambahkan kolom `Jabatan`, `AP1`, dan `AP2` (menampilkan nama approver) tepat setelah kolom `Departement`, serta hapus tampilan teks AP1/AP2 di bawah kolom `Reg No`.
- [x] **Rename `KPI Sub` -> `Sub KPI`, Opsi `2–6`, Syarat Satuan `%`, & Tag Nama Warna Lembut**:
  - Ubah seluruh label tampilan, pesan validasi, dan tooltip dari `KPI Sub` menjadi `Sub KPI`.
  - Ubah opsi jumlah menjadi **`2–6`** (hapus opsi `1`).
  - Tampilkan ceklist `Sub KPI` hanya apabila satuan KPI menggunakan persentase (`%`), dan nonaktifkan otomatis `Sub KPI` bila satuan diubah ke non-persen.
  - Pada tabel KPI Setting / Approval / Tracking, tampilkan tag `Sub KPI` hanya berupa nama sub (contoh: `Biaya Listrik`, `Biaya Air`) dengan warna latar lembut berbeda per tag (tanpa ungu/pink).
- [x] **Petunjuk Format Excel & Adaptasi Otomatis KPI Tracking untuk `Sub KPI`**:
  - Tambahkan instruksi pada Template/Export Excel KPI Setting mengenai: (1) jika KPI memiliki `Sub KPI` dan ditracking bulanan per Sub KPI, upload KPI terlebih dahulu tanpa Sub KPI lalu tambahkan Sub KPI secara manual di sistem; (2) rekomendasi untuk tidak melakukan tracking per Sub KPI karena berpotensi menambah kewajiban RCA.
  - Pastikan Download Template, Export Excel, dan Import Excel di `KPI Tracking` (`KPIPage.tsx`) otomatis beradaptasi ketika KPI Setting memiliki `Sub KPI` (baris nama sub & target per bulan sub terisi dan divalidasi sesuai format target masing-masing sub).
- [x] **Validasi Format Upload Excel di Modal Edit KPI & Penghalusan Warna Kuning**:
  - Saat klik ikon Edit di kolom Target untuk baris hasil Upload Excel yang tidak sesuai Master KPI, tampilkan mark merah lembut pada field yang bermasalah di dalam drawer/modal, blokir `Simpan Perubahan` hingga seluruh ketidaksesuaian diperbaiki, dan tampilkan daftar field bermasalah pada tooltip tombol `Simpan Perubahan`.
  - Haluskan intensitas warna kuning penyesuaian target (`amber-50/45` / `yellow-50/55`, border tipis) dan ubah teks panduan menjadi `"Silakan isi target bulanan sesuai rencana pencapaian Anda."`.
