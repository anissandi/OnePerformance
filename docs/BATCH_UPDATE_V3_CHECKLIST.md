# Batch Update V3 Checklist — One Performance System

Dokumen kontrol implementasi untuk 7 poin penyempurnaan lanjutan (Welcome/Goodbye Modal, Akses Reset Password HR ICF, Uncheck Validator pada Administrator, Appraisal Analytics Bottleneck & In-Progress Detail, serta Appraisal Detail & Kolom Kalkulasi Appraisal Form pada `/summary`).

- [x] **1. Popup Welcome & Goodbye (`SessionGreetingModals.tsx` & `authStore.ts`)**:
  - Durasi auto-close: **Welcome = 10 detik** (`10000ms`), **Goodbye (Logout) = 5 detik** (`5000ms`).
  - Lebar kedua popup diperbesar **+30%** (`max-w-[666px]` dari `max-w-lg` `512px`).
  - Tema warna menggunakan **biru dongker gradasi** (`from-[#0B1630] via-[#15254D] to-[#213B73]`) dengan icon berwarna korporat (tanpa warna ungu/pink).
  - Jika user sudah mengunggah foto profil (`getUserProfilePhoto`), icon digantikan dengan **foto profil user di dalam lingkaran (`rounded-full object-cover`)**.

- [x] **2. Default Hak Reset Password untuk `HR ICF` & `Administrator` (`authStore.ts`, `AccessManagement.tsx`, `UserManagement.tsx`)**:
  - Secara default hanya role **`Administrator`** dan **`HR ICF`** yang memiliki akses me-reset password user (dan dapat diperluas secara eksplisit via Access Management `setting_user_mgmt_login` / `setting_login_mgmt`).
  - Tombol Reset Password di tabel User Management dan daftar akun terblokir pada Login Management dijaga dengan pengecekan kewenangan role.

- [x] **3. Uncheck `Approval Validate HR ICF` pada Role `Administrator` (`UserManagement.tsx`, `authStore.ts`, `supabaseClient.ts`, & workflow stores)**:
  - Checkbox `Approval Validate HR ICF` (`isHrIcfValidator`) pada role `Administrator` dapat di-uncheck dan tersimpan persisten ke Supabase (`pa_users` & `pa_kv_state`).
  - Seluruh pengecekan kewenangan tahap **Validate (HR ICF)** menggunakan helper terpusat `canUserValidateHrIcf(user)` yang menghormati nilai eksplisit `isHrIcfValidator === false`.

- [x] **4. Appraisal Analytics — `Approval Tracking & Bottleneck` (`AnalyticsDashboard.tsx`)**:
  - Penambahan tag modul kecil berwarna di dalam card yang memfilter data sesuai modul saat diklik.
  - Penyesuaian jumlah layer secara dinamis berdasarkan modul yang dipilih: **5 layer** (`Submitted`, `Checking`, `Approval 1`, `Approval 2`, `Validate`) untuk KPI & SMART Goals, serta **3 layer** (`Submitted`, `AP1`, `AP2`) untuk modul lainnya.
  - Saat card di-expand, otomatis menampilkan tabel/grid breakdown seluruh status (`Completed`, `Waiting`, `Revision`) per modul & layernya.

- [x] **5. Appraisal Analytics — Klik Card & Kolom Modul In Progress + Status Approval (`AnalyticsDashboard.tsx`)**:
  - Stat cards utama di bagian atas Appraisal Analytics dapat diklik untuk membuka popup daftar karyawan per status (`Semua`, `Completed`, `In Progress`, `Not Started`).
  - Pada filter/tag **`In Progress`** (baik pada popup Stat Card Appraisal Analytics maupun popup Module Completion Overview), ditampilkan kolom **Modul yang Sedang In Progress** beserta **Status Approval spesifiknya**.

- [x] **6. `/summary` — `Appraisal Detail` Drawer: Tag Modul Detail & Perbaikan Bobot Appraisal Form (`PerformanceAppraisalSummary.tsx` & `mockEmployees.ts`)**:
  - Penambahan tag modul interaktif pada popup `Appraisal Detail` (`View Detail`) untuk melihat rincian tiap modul seperti di `/appraisal`:
    - **KPI**: menampilkan tabel **KPI Setting** jika sudah disubmit/draft namun belum Full Approved (`Validated`), atau tabel **KPI Tracking** lengkap dengan **tag RCA** & rincian RCA jika sudah Full Approved.
    - Modul lainnya (**SMART Goals**, **Appraisal Form**, **Project Outside Job Scope**, **Managerial Skill**, **Management Interview**, **Inter-Dept Feedback**) menampilkan tabel detail masing-masing.
  - Perbaikan perhitungan bobot modul Appraisal Form agar mengambil langsung persentase utuh dari `/settings/scores-calibration` (mis. `10%` atau `15%`, tidak lagi terpotong pembulatan `Math.round(10/3)*3 = 9%`).

- [x] **7. `/summary` — Tabel `Employee Appraisal Results`: Kolom Nilai Gabungan Appraisal Form (`PerformanceAppraisalSummary.tsx` & `mockEmployees.ts`)**:
  - Pemisahan skor aktual masing-masing `Form A` (60%), `Form B` (25%), dan `Form C` (15%) sesuai konfigurasi Master Appraisal Form.
  - Penambahan kolom hasil kalkulasi **Nilai Form (Gabungan)** di bawah grup kolom **Appraisal Form** pada tabel `Employee Appraisal Results` dan export Excel (menampilkan Score & Grade seperti kolom lainnya tanpa perkalian bobot pada tabel).

## Lanjutan Penyempurnaan V3.1 (5 Poin)

- [x] **8. Filter Multi-Select Checklist Berwarna Soft + Headcount di Appraisal Analytics (`AnalyticsDashboard.tsx`)**:
  - Seluruh filter (`Company Unit`, `Division`, `Department`, `Module`, `Year`, `Month`) menggunakan mode checklist multi-select agar dapat memilih lebih dari 1 opsi.
  - Setiap dropdown (selain `Year` & `Month`) menampilkan angka headcount per opsi, dan setiap item dropdown menggunakan warna soft berbeda tanpa warna ungu & pink.

- [x] **9. Pemisahan Kolom `Modul Sedang In Progress` & `Status Approval` Singkat pada Popup Card Appraisal Analytics (`AnalyticsDashboard.tsx`)**:
  - Memisahkan `Modul Sedang In Progress` dan `Status Approval` menjadi 2 kolom terpisah.
  - Menyederhanakan `Status Approval` hanya menyebutkan status inti saja (contoh: `Validated`, `Approved`, `Checked`, `Pending`, `Revision`, `Draft`), serta menghapus kolom `Ringkasan` / `Keterangan`.

- [x] **10. Penyeragaman Ukuran Legend & Breakdown Status di Card `Approval Tracking & Bottleneck` (`AnalyticsDashboard.tsx`)**:
  - Memperkecil legend `Completed`, `Waiting`, `Revision` agar selalu 1 baris (`flex-nowrap`) dengan ukuran teks & dot yang identik.
  - Menyamakan ukuran seluruh baris pada Breakdown Status (`Done`, `Wait`, `Rev`) agar seragam seperti ukuran kalimat `Done`.

- [x] **11. Default Halaman Pasca-Login ke `Appraisal Analytics` dengan Fallback ke `Dashboard` (`defaultLandingRoute.ts`, `LoginPage.tsx`, `routes.tsx`, `Topbar.tsx`, `AnalyticsDashboard.tsx`)**:
  - Setelah login, user diarahkan secara default ke `Appraisal Analytics` apabila role memiliki akses, atau otomatis ke `Dashboard` apabila role tidak memiliki/tidak diberi akses `Appraisal Analytics`.

- [x] **12. Penyederhanaan Tampilan Kolom `Nilai Form` pada `/summary` (`PerformanceAppraisalSummary.tsx`)**:
  - Kolom `Nilai Form` pada tabel `Employee Appraisal Results` dan export Excel hanya menampilkan Score & Grade seperti kolom modul lainnya tanpa memunculkan perkalian bobot.

- [x] **13. Penguncian Ketat Hak Akses `Unit Usaha yang Di-Allow untuk HR Checker (Lintas Unit Usaha)` (`authStore.ts`, `UserManagement.tsx`, `Dashboard.tsx`, `AnalyticsDashboard.tsx`, `Approvals.tsx`, `monitoringData.ts`)**:
  - Memastikan `getEffectiveCheckerUnits` murni mengembalikan unit usaha yang diceklist pada field `checkerUnits` tanpa mencampur `managedUnits`, `roleAllowedUnits`, atau unit asal yang tidak diceklist.
  - Memperbaiki dropdown ceklist `checkerUnits` di modal Add/Edit User agar dapat meng-uncheck unit asal dan mewajibkan minimal 1 unit usaha terpilih saat fitur Checker diaktifkan.
  - Mengunci antrean Dashboard Approval, halaman Approvals, Monitoring, dan Appraisal Analytics bagi HR Checker hanya kepada unit usaha yang diceklist.
