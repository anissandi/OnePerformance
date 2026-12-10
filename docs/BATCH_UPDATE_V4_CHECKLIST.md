# Batch Update V4 Checklist — KPI Business (Create, Approver, Tracking) & Master KPI Business

Dokumen pelacak eksekusi sebelum dan selama implementasi agar tidak ada poin yang terlewat serta mematuhi **Zero-Data-Loss Rule #4** (`AGENTS.md`).

## Aturan Permanen
- Seluruh data user dan transaksi eksisting di Supabase (`pa_users`, `pa_kpi_business`, `pa_kpi_trackings`, `pa_kv_state`, `pa_master_catalogs`, `pa_evidence_files`, `pa_rca_submissions`) wajib terjaga utuh tanpa penghapusan data maupun draft.
- Tidak menggunakan hardcode atau penyimpanan `localStorage` sementara sebagai sumber utama; seluruh state baru terhubung ke Supabase (`api/pa-sync.js`, Edge Function `mainAppRoutes.tsx`, PostgREST, dan migrasi SQL non-destruktif).
- Palet warna tag lembut korporat (sky, teal, emerald, amber, blue, cyan, slate, orange) — tanpa warna ungu/pink.

---

## A. CREATE DAN APPROVER KPI BUSINESS (KPI GROUP & KPI UNIT) — SETTING & TRACKING

- [ ] **1. Setup Akses Create & Tracking KPI Business di User Management + Delegasi** *(Implementation in progress; build, backend authorization, delegation, and remote migration verification pending)*
  - Tambah opsi ceklist **`Akses Create & Tracking KPI Business (KPI Group & KPI Unit)`** pada modal Add/Edit User → **Setup Fungsi Approval Khusus & Akses Role** (`UserManagement.tsx`).
  - Sediakan ceklist **Nama Group** (dinamis dari Master Company, mis. `RSUP Group`, `Sambu Group`) dan ceklist **Nama Unit Usaha** (dinamis dari Master Company Units).
  - User yang diberi akses hanya dapat melakukan Create & Tracking sesuai Group / Unit Usaha yang diceklist (`isKpiBusinessCreator`, `kpiBusinessCreateGroups`, `kpiBusinessCreateUnits`).
  - Migrasi SQL non-destruktif `supabase/migrations/202611260001_pa_kpi_business_access_and_tracking.sql` + sinkronisasi penuh di `api/pa-sync.js`, `supabase/functions/server/mainAppRoutes.tsx`, `supabaseClient.ts`, `DataSync.tsx`, dan `masterCompanyStore.ts`.
  - Dukungan penuh **Delegasi** (`kpiSetting` & `kpiTracking`): penerima delegasi mendapatkan hak workspace (view/create/edit/delete/submit) dan hak approve yang sama dengan pemberi delegasi sesuai modul & akses delegasi yang diberikan (`SupervisorSettingKPIPage`, `EmployeeSettingKPIPage`, `KPIPage`, `Sidebar`).

- [ ] **2. Alur Approver / Revision KPI Group (Setting & Tracking) — 2 Step** *(Implementation in progress; approval actions and end-to-end verification pending)*
  - Alur **KPI Group** baik **Setting** maupun **Tracking** hanya **2 tahap**:
    `Submitted -> Validated`
  - Submit dilakukan oleh Owner (user yang diceklist akses Group terkait) atau penerima Delegasi aktif.
  - Tahap `Validated` / `Revision` dilakukan oleh user yang diberi akses **Approval Validate HR ICF** di User Management (`canUserValidateHrIcf`, termasuk dukungan delegasi approve).
  - Sinkronisasi status, catatan revisi, notifikasi, task `/dashboard/approval`, dan halaman review `/approvals/settings/kpi/group` (tab fase `KPI Setting` & `KPI Tracking`).

- [ ] **3. Alur Approver / Revision KPI Unit (Setting & Tracking) — 4 Step** *(Implementation in progress; AP1/AP2 actions, authorization, and end-to-end verification pending)*
  - Alur **KPI Unit** baik **Setting** maupun **Tracking** terdiri dari **4 tahap**:
    `Submitted -> Checked -> Approver (AP1 / AP2) -> Validated`
  - Submit dilakukan oleh Owner (user yang diceklist akses Unit Usaha terkait) atau penerima Delegasi aktif.
  - **Step 2 (`Checked` / `Revision`)**: oleh user yang diberi akses **Approval Check KPI Business (KPI Group & KPI Unit)** sesuai cakupan unit usaha.
  - **Step 3 (`AP1 / AP2` `Approve` / `Revision`)**: mengikuti aturan approver berjenjang `Reg No AP1` & `Reg No AP2` milik Owner KPI Unit (1 kali klik jika `AP1 = AP2`, berurutan `AP1 -> AP2` jika berbeda, mendukung delegasi approve & Take Over).
  - **Step 4 (`Validated` / `Revision`)**: oleh user yang diberi akses **Approval Validate HR ICF** di User Management.
  - Isolasi penuh data KPI Business Tracking per Group / Unit Usaha (`months`, `cellsMap`, `Evidence Documents`, `RCA`, `validatedMonths`, `Cancel Submit`) serta halaman review `/approvals/settings/kpi/gm` untuk `KPI Setting` & `KPI Tracking`.

---

## B. MASTER KPI BUSINESS (`/settings/master/kpi`)

- [ ] **1. Tag Group & Tag Unit Usaha Berwarna Lembut pada Master KPI Format** *(Implementation in progress; build and runtime verification pending)*
  - Pada `/settings/master/kpi` → `KPI Format` → sub-tab **`KPI (Group)`**: tambahkan bar **tag Group** berwarna lembut; data KPI Group existing otomatis masuk ke tag **`KPI RSUP GROUP`**.
  - Pada sub-tab **`KPI (Unit)`**: tambahkan bar **tag Unit Usaha** berwarna lembut; data KPI Unit existing otomatis masuk ke tag **`KPI PT RSUP (Industry)`**.

- [ ] **2. Sinkronisasi Dua Arah (Master <-> User Terkait) & Tabel History Update di Master** *(Implementation in progress; conflict-safe semantics and backend persistence verification pending)*
  - Hubungkan dua arah (*bi-directional live sync*) antara Master KPI Business (`KPI (Group)` per Group & `KPI (Unit)` per Unit Usaha) dengan data KPI Business milik user terkait di `/setting/kpi` (`pa_kpi_business`, `pa_kpi_business_by_scope_v1`, `master_kpi_formats_v1`): perubahan di Master langsung memperbarui KPI user terkait, dan perubahan di user terkait (atau delegasinya) langsung memperbarui Master.
  - Tampilkan tabel **History Update** di bagian bawah tabel Master KPI Business (`KPI (Group)` & `KPI (Unit)`) dengan kolom persis:
    `Update by; Date; Time; Section Update; Perspektif Update; KPI Update; Column Update; Value Change`
  - Persistensi penuh riwayat perubahan ke Supabase (`pa_kv_state` & `pa_master_catalogs`).

---

## C. DATABASE MIGRATION & BACKEND ENDPOINT ENFORCEMENT

- [ ] **1. Migrasi SQL Idempotent & Non-Destruktif (`202611260001_pa_kpi_business_access_and_tracking.sql`)**
  - Pastikan kolom `is_kpi_business_checker`, `kpi_business_checker_units`, `is_kpi_business_creator`, `kpi_business_create_groups`, dan `kpi_business_create_units` tersedia pada `public.pa_users` tanpa mengubah data lama.
  - Tambahkan tabel relasional `public.pa_master_kpi_business_history` beserta RLS/policy & indeks pendukung KPI Business (`pa_kpi_business`, `pa_kpi_trackings`).
  - Eksekusi SQL pada database Supabase remote (perlu dijalankan melalui Supabase SQL Editor karena sandbox tidak memegang `SUPABASE_SERVICE_ROLE_KEY` / koneksi DDL remote).

- [x] **2. Validasi Server-Side & Fallback Aman pada `api/pa-sync.js` dan `supabase/functions/server/mainAppRoutes.tsx`** *(Verified with automated handler tests & production build)*
  - Fallback 4-lapis saat upsert `pa_users` (`full` -> `pre20261126` -> `legacy` -> `minimal`) dan sinkronisasi `pa_managed_users_v1` agar kolom existing tidak pernah terhapus meski migrasi SQL belum dieksekusi.
  - Validasi otorisasi & urutan stage KPI Business di server (`kpi-business-status`, `kv-map-merge`, `kpi-business`, `kpi-tracking` scope `business:*`): KPI Group wajib 2-step (`Submitted -> Validated`), KPI Unit wajib 4-step (`Submitted -> Checked -> AP1/AP2 -> Validated` sesuai `reg_no_ap1`/`reg_no_ap2` & delegasi aktif).
  - Endpoint append-only terdeduplikasi untuk `pa_master_kpi_biz_history_v1` + `pa_master_kpi_business_history` serta sanitasi `storagePath` bucket `pa-evidence` untuk scope `group:...` / `unit:...`.

---

## D. MANAGEMENT INTERVIEW & DOWNLOAD DATA USER (`/settings/data-sync`)

- [x] **1. Penyimpanan Jadwal Management Interview (`/calibration/management-interview`) & Tampilan + Tombol `Assess` di Approver (`/approvals/management-interview`)** *(Verified with automated handler tests, TypeScript check & production build)*
  - Hapus auto-reset destruktif `pa_mi_cleared_2026_v1` (`mi-clear-all`) saat hidrasi Supabase yang menghapus jadwal baru.
  - Sinkronkan jadwal secara atomik per `id` ke `pa_interview_schedules` dan `pa_interview_schedules_v1` di `api/pa-sync.js`, `mainAppRoutes.tsx`, dan `supabaseClient.ts` (termasuk `GET /api/pa-sync` & live refresh saat halaman dibuka).
  - Pastikan rute `/calibration/management-interview` dan `/approvals/management-interview` serta menu Sidebar `Approvals -> Management Interview` tampil bagi Interviewer/Approver terkait, menampilkan jadwal pada tabel beserta tombol **`Assess`** yang membuka modal form penilaian 3 aspek yang sudah tersedia.

- [x] **2. Kolom Tambahan pada `Download Excel` di `/settings/data-sync`** *(Verified with automated header order check, TypeScript check & production build)*
  - Tambahkan kolom **`Unit Usaha`** tepat setelah kolom **`Nama`**.
  - Tambahkan kolom **`Nama AP1`** tepat setelah kolom **`Reg No AP1`**.
  - Tambahkan kolom **`Nama AP2`** tepat setelah kolom **`Reg No AP2`**.
  - Pastikan file hasil `Download Excel` tetap kompatibel bila diunggah kembali melalui `Upload Excel Karyawan` (`r["Unit Usaha"]`).
