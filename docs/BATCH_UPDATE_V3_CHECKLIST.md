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
  - Penambahan kolom hasil kalkulasi **Nilai Form (Gabungan)** di bawah grup kolom **Appraisal Form** pada tabel `Employee Appraisal Results` dan export Excel, lengkap dengan perhitungan kontribusi terhadap bobot modul di `/settings/scores-calibration`.
