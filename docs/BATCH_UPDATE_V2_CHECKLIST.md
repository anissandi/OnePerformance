# Batch Update V2 Checklist (Recorded Before Execution)

Dokumen ini mencatat seluruh poin perbaikan dan penyesuaian sebelum dieksekusi agar progres dapat dilanjutkan kapan saja apabila sesi terputus. Seluruh implementasi wajib mematuhi aturan Live Production di `AGENTS.md` (Tanpa Hardcode/localStorage-only, Terhubung ke Backend & Database Supabase + `api/pa-sync.js` + `mainAppRoutes.tsx`, Analisis Lintas Modul & Lolos `tsc`/`npm run build`, serta Zero-Data-Loss Rule).

## A. USER MANAGEMENT & CALIBRATION SETTING
- [x] **A1. `/settings/user` (`UserManagement.tsx`, `authStore.ts`, `api/pa-sync.js`, `mainAppRoutes.tsx`)**:
  - Rename field `Status` pada modal Add/New/Edit User menjadi **`Status Akun`**.
  - Tambahkan tepat di bawah `Status Akun` field **`Status Appraisal`** dengan dropdown `Active` / `Inactive` (default backward-compatible `Active` untuk seluruh user eksisting yang belum memiliki nilai, tersimpan ke `appraisalStatus` di Supabase `pa_users` / payload JSONB).
  - Validasi lintas sistem:
    - Jika `Status Appraisal === "Active"`: user ikut dalam appraisal, dihitung pada Headcount Kalibrasi, Appraisal Analytics, serta tampil pada Summary (`/summary`), Monitoring (`/monitoring/*`), dan Tabel Kalibrasi sesuai keikutsertaan modul `Groupings`-nya.
    - Jika `Status Appraisal === "Inactive"`: user tetap dapat login bila `Status Akun === "Active"`, namun tidak ikut appraisal sehingga datanya tidak di-headcount dan tidak muncul di menu-menu penilaian terkait (Summary, Monitoring, Kalibrasi, Analytics).
- [x] **A2. `/calibration/setting/group` & `/calibration/setting/company-units` (`CalibrationSetting.tsx`, `routes.tsx`)**:
  - Rename tab `Summary` menjadi **`Headcount Summary`**.
- [x] **A3. `/calibration/setting/group` & `/calibration/setting/company-units` — Tab `KPI Summary (YTD)` (`CalibrationSetting.tsx`, `routes.tsx`)**:
  - Tambahkan tab **`KPI Summary (YTD)`** tepat setelah tab **`Headcount Summary`** pada `/calibration/setting/group` dan `/calibration/setting/company-units`.
  - Isi halaman `KPI Summary (YTD)`: ringkasan pencapaian KPI Tracking (YTD) dari unit-unit usaha di dalam Group — menampilkan Summary per Group serta breakdown Summary per Unit Usaha, dan otomatis ter-insert / tersinkronisasi pada `/calibration/setting/company-units` sesuai data live KPI Tracking Business/Personal di backend.

## B. DASHBOARD
- [x] **B1. `/dashboard` (`Dashboard.tsx`, `StaffDashboard.tsx`, dll.)**:
  - Pada timeline Performance Appraisal, rename **`Measurement (Tracking & Project)`** menjadi **`Measurement (Tracking KPI & SMART Goals)`**, serta sesuaikan juga tag/label terkaitnya.
  - Pastikan judul tahun timeline bersifat **dinamis** mengikuti tahun siklus appraisal yang sedang aktif/berjalan saat ini (contoh: jika tahun aktif `2026` tampil `2026 Performance Appraisal`, jika `2027` otomatis tampil `2027 Performance Appraisal`).

## C. DATA USER UPLOAD (`/settings/data-sync`)
- [x] **C1. `DataSync.tsx`**:
  - Pada tabel Data Sync & Upload Data Karyawan, buat kolom **`No`** bersifat dinamis dan berurutan (`1, 2, 3, ...`); apabila user lupa mengisi kolom `No` pada file Excel, sistem otomatis memberi nomor urut berurutan (bukan kosong/acak) dan penomoran tabel mengikuti urutan baris hasil filter.
  - Tambahkan tag/dropdown filter di atas tabel: **`Divisi`**, **`Departemen`**, **`Bagian`**, **`Role`**, dan **`Groupings`**.

## D. APPRAISAL ANALYTICS DETAIL (`/analytics` / `AnalyticsDashboard.tsx`)
- [x] **D1. Card `Approval Tracking & Bottleneck`**:
  - Bar dengan status **`Waiting`** atau **`Revision`** dapat diklik untuk membuka popup detail data sesuai cakupan hak akses user login.
  - Contoh informasi baris `Waiting`: `{{Nama Karyawan}} menunggu approval {{Nama Modul}} dari {{Tahap Approver, mis. Approver 1}} ({{Nama Approver}}) yang disubmit tgl {{Tanggal masuk ke approver tsb}}` (mengambil tanggal aktual tahapan sebelumnya selesai / tanggal masuk ke approver terkait, atau tanggal submit bila tahap pertama).
- [x] **D2. Card `Score / Grade Distribution` (`Setting vs Actual Proportion (%)`)**:
  - Bar grafik dapat diklik untuk memunculkan popup detail daftar karyawan yang memiliki **Grade & Score Aktual** sesuai bar yang diklik (terfilter sesuai hak akses user login).
- [x] **D3. Card `Module Completion Overview`**:
  - Card setiap modul di dalam `Module Completion Overview` (maupun segmen statusnya) dapat diklik untuk memunculkan popup detail karyawan dengan status **`Completed`**, **`In Progress`**, dan **`Not Started`** (terfilter sesuai hak akses user login & keikutsertaan modul grouping karyawan).

## E. VALIDASI JUMLAH DATA MONITORING & SUMMARY
- [x] **E1. `/monitoring/*` (`monitoringData.ts` & seluruh halaman Monitoring HR/Supervisor)**:
  - Pastikan card **`Total Employees`** dan seluruh summary card lainnya hanya menghitung karyawan yang benar-benar mengikuti modul tersebut (berdasarkan konfigurasi bobot/modul `Groupings`, `Status Akun === "Active"`, `Status Appraisal === "Active"`, dan hak akses user login).
  - Ketika filter diubah, angka pada summary card otomatis ikut ter-update mengikuti hasil filter aktif.
  - Tambahkan filter **`Divisi`**, **`Departemen`**, dan **`Bagian`** pada halaman Monitoring.
- [x] **E2. `/summary` (`PerformanceAppraisalSummary.tsx`)**:
  - Pastikan card **`Total Employees`** dan card lainnya akurat sesuai jumlah karyawan peserta appraisal di dalam cakupan hak akses user login, serta ikut mengikuti filter aktif.
  - Pindahkan baris filter ke **bawah deretan summary card**.
  - Buat badge/elemen grade pada card **`Grade Distribution`** bersifat interaktif (clickable) sehingga saat grade diklik otomatis memfilter tabel (dan klik ulang membuka filter kembali).

## F. RENAME MENU DOCUMENTS -> USER GUIDE
- [x] **F1. `/documents` (`Sidebar.tsx`, `MenuManagement.tsx`, `AccessManagement.tsx`, `DocumentsPage.tsx`, `LangContext.tsx`, `routes.tsx`)**:
  - Rename label menu **`Documents`** menjadi **`User Guide`** di seluruh sidebar, manajemen menu/akses, header halaman `/documents`, dan kamus bahasa (tetap menjaga kompatibilitas key route `/documents` agar link lama tidak rusak).

## G. ACCESS MANAGEMENT MULTI-ROLE CHECKLIST
- [x] **G1. `/settings/access-management` (`AccessManagement.tsx`)**:
  - Pada tab **Role**, ubah cara setup hak akses sehingga admin dapat memilih/mencentang **lebih dari 1 Role sekaligus** (multi-select checklist role) untuk menerapkan/mengatur tick hak akses modul secara efisien pada beberapa role yang memiliki akses sama atau mirip.

## H. GIMMICK POPUP WELCOME LOGIN & LOGOUT (AUTO-CLOSE 5 DETIK)
- [x] **H1. Popup Welcome Saat Login (`AppFrame.tsx` / `LoginPage.tsx` / `ApproverLoginReminderModal.tsx`)**:
  - Tampilkan popup sambutan otomatis sesaat setelah berhasil login dengan ikon & warna korporat lembut profesional (tanpa warna ungu/pink) serta progress bar auto-close 5 detik:
    > *"Selamat {{Pagi/Siang/Sore/Malam}} {{nama user login}}, Selamat Datang di One Performance!*
    > *Setiap peran punya arti, setiap kontribusi saling melengkapi. Mari mulai dengan semangat, karena keberhasilan kita adalah hasil kerja bersama."*
  - Khusus user yang memiliki antrian approval tertunda (**Approver**), pastikan popup **Notification Reminder Approval** (`ApproverLoginReminderModal`) baru muncul **setelah** popup Welcome ini selesai/ditutup (tidak saling bertumpuk).
- [x] **H2. Popup Terima Kasih Saat Logout (`Topbar.tsx` / `Sidebar.tsx` / `Layout.tsx` / `LoginPage.tsx`)**:
  - Saat user klik tombol **Logout**, tampilkan popup profesional dengan ikon & progress bar warna lembut (selain ungu/pink) berdurasi auto-close 5 detik:
    > *"Terima Kasih Telah Menggunakan One Performance!*
    > *Satu langkah telah kita selesaikan, satu proses telah kita lalui. Semoga apa yang kita kerjakan hari ini membawa kebaikan bagi kita semua. Selamat melanjutkan aktivitas!"*
