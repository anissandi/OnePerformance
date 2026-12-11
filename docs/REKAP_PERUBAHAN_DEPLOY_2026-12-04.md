# Rekap Perubahan untuk Update dan Deploy — 4–10 Desember 2026

> Dokumen referensi untuk model atau pengembang berikutnya. Dibuat berdasarkan riwayat Git yang terlihat pada 10 Desember 2026 (UTC), dengan asumsi “tanggal 4” berarti 4 Desember 2026. Ini bukan bukti bahwa perubahan sudah di-push atau di-deploy.

## Cakupan dan cara membaca

- Riwayat: **41 commit** dan **104 file unik**, dari 4 Desember 2026 sampai commit `df5759f` pada 10 Desember 2026.
- Bagian “Perubahan per commit” memuat nama perubahan persis sesuai subjek commit dan file yang terkait. `A` = ditambahkan; `M` = diubah; `D` = dihapus.
- Indeks di bagian akhir memetakan setiap file ke commit terkait. Uraian berdasarkan pesan commit, bukan audit baris-per-baris terhadap seluruh perubahan.
- Status workspace yang belum di-commit dicatat terpisah; riwayat Git tidak membuktikan tanggal atau isi perubahan lokal tersebut.

## Hal penting untuk model berikutnya

1. Baca `AGENTS.md` dan `guidelines/Guidelines.md` sebelum melakukan update. Pertahankan seluruh data user, draft, transaksi, lampiran, status dan riwayat approval; jangan melakukan reset atau migrasi destruktif.
2. Fitur data persisten menggunakan integrasi backend/Supabase yang sudah ada. Periksa sinkronisasi API, Edge Function, database, dan kompatibilitas data lama sebelum mengubahnya. Jangan menambahkan penyimpanan sementara sebagai sumber utama.
3. Approval KPI Personal, KPI Business, RCA dan SMART Goals memiliki perbedaan alur untuk Director/GM/VGM serta kompatibilitas workflow lama. Pertahankan `flowMode` dan data historis yang sudah ada.
4. Master KPI Group/Unit memiliki ekspor/impor Excel dengan 12 kolom Monthly Target, review dan validasi. File Excel v1 tetap didukung; target Sub KPI harus diatur per Sub KPI di sistem dan bulan inactive tidak boleh diisi sembarangan.
5. Histori Master KPI diambil dari snapshot arsip siklus; arsip lama tanpa snapshot master hanya dapat menampilkan data KPI Business yang memang tersedia. Jangan mengarang atau mengisi ulang histori yang tidak ada.
6. Editor KPI dan format kolom target yang ada masih menggunakan siklus 2026 di beberapa bagian. Jangan mengasumsikan fitur tahun berikutnya sudah sepenuhnya dinamis.
7. `supabase/migrations/202611260001_pa_kpi_business_access_and_tracking.sql` termasuk dalam riwayat. Periksa isi, status penerapan, dampak dan kompatibilitas migrasi sebelum tindakan apa pun; jangan menjalankan migrasi atau deploy hanya berdasarkan dokumen ini.

## Verifikasi terakhir yang tercatat

- `npm run build`: berhasil pada perubahan terakhir, dengan peringatan ukuran chunk Vite.
- `node src/app/pages/hr/settings/masterKpiExcel.test.mjs`: berhasil untuk round-trip Group/Unit, file lama, tracking dan pemicu RCA.
- `node src/app/store/kpiApprovalFlows.test.mjs`: berhasil.
- `node src/app/store/batchFeaturesV729.test.mjs`: berhasil pada perubahan histori tahunan sebelumnya.
- `npx tsc --noEmit --pretty false`: belum berhasil karena error yang sudah ada di `src/app/data/mockEmployees.ts(324,64)` terkait properti `ctx.users`.
- Hasil di atas adalah catatan pada saat perubahan dibuat, bukan jaminan kondisi workspace atau deployment saat dokumen dibaca. Jalankan kembali pemeriksaan yang relevan sebelum deploy.

## Kondisi workspace saat dokumen disusun

Perubahan berikut sudah ada di workspace dan belum di-commit pada saat pemeriksaan. Jangan menimpa, menghapus, atau menganggapnya termasuk commit yang tercantum tanpa pemeriksaan lebih lanjut:

```text
 M package.json
 M pnpm-lock.yaml
 M src/app/pages/employee/ProjectOutsidePage.tsx
 M src/app/pages/hr/settings/ArchivePage.tsx
 M src/app/pages/shared/rcaStore.ts
 M src/app/pages/supervisor/managementInterviewResultStore.ts
 M src/app/pages/supervisor/setting/ManagementInterviewSetting.tsx
?? plans/approval-chain-team-visibility.md
?? plans/inventaris-teks-ui.md
?? plans/translate-en.md
?? plans/update-github-source.md
```

## Perubahan per commit

### 2026-12-04 — `d3a217f` — Integrate KPI Business access and approval workflows

- `M` `api/pa-sync.js`
- `A` `docs/BATCH_UPDATE_V4_CHECKLIST.md`
- `M` `src/app/pages/employee/KPIPage.tsx`
- `M` `src/app/pages/hr/setting/KPISetting.tsx`
- `M` `src/app/pages/hr/settings/DataSync.tsx`
- `M` `src/app/pages/hr/settings/MasterKPI.tsx`
- `M` `src/app/pages/hr/settings/UserManagement.tsx`
- `M` `src/app/pages/hr/settings/masterCompanyStore.ts`
- `M` `src/app/pages/hr/settings/masterKpiStore.ts`
- `M` `src/app/pages/staff/EmployeeSettingKPIPage.tsx`
- `M` `src/app/pages/supervisor/setting/KPISetting.tsx`
- `M` `src/app/services/supabaseClient.ts`
- `M` `src/app/store/authStore.ts`
- `A` `src/app/store/kpiBusinessWorkflowStore.ts`
- `M` `supabase/functions/server/mainAppRoutes.tsx`
- `A` `supabase/migrations/202611260001_pa_kpi_business_access_and_tracking.sql`

### 2026-12-04 — `bc4d96f` — Harden KPI Business backend endpoints and SQL migration

- `M` `api/pa-sync.js`
- `M` `docs/BATCH_UPDATE_V4_CHECKLIST.md`
- `M` `src/app/pages/hr/settings/masterKpiStore.ts`
- `M` `src/app/services/supabaseClient.ts`
- `M` `src/app/store/kpiBusinessWorkflowStore.ts`
- `M` `supabase/functions/server/mainAppRoutes.tsx`
- `M` `supabase/migrations/202611260001_pa_kpi_business_access_and_tracking.sql`

### 2026-12-04 — `25ce778` — Fix missing getMasterCompanyGroups import and KPI Business typing

- `M` `src/app/pages/employee/KPIPage.tsx`
- `M` `src/app/store/authStore.ts`
- `M` `src/app/store/kpiBusinessWorkflowStore.ts`

### 2026-12-04 — `56789b5` — Fix Management Interview schedule sync/assessment and Data Sync Excel export columns

- `M` `api/pa-sync.js`
- `M` `docs/BATCH_UPDATE_V4_CHECKLIST.md`
- `M` `src/app/components/Sidebar.tsx`
- `M` `src/app/pages/hr/settings/AccessManagement.tsx`
- `M` `src/app/pages/hr/settings/DataSync.tsx`
- `M` `src/app/pages/hr/settings/MenuManagement.tsx`
- `M` `src/app/pages/supervisor/ManagementInterviewCheckIn.tsx`
- `M` `src/app/pages/supervisor/interviewScheduleStore.ts`
- `M` `src/app/pages/supervisor/monitoring/ManagementInterviewMonitoring.tsx`
- `M` `src/app/routes.tsx`
- `M` `src/app/services/supabaseClient.ts`
- `M` `supabase/functions/server/mainAppRoutes.tsx`

### 2026-12-04 — `5ded0f7` — Update PA Summary, sequential Management Interview, KPI Sub & upload target flow, and ID translations

- `A` `docs/BATCH_UPDATE_V5_CHECKLIST.md`
- `M` `src/app/components/KPITableView.tsx`
- `M` `src/app/components/SettingApprovalDrawer.tsx`
- `M` `src/app/components/Sidebar.tsx`
- `M` `src/app/context/LangContext.tsx`
- `M` `src/app/context/sidebarTranslations.ts`
- `M` `src/app/pages/employee/KPIPage.tsx`
- `M` `src/app/pages/hr/AnalyticsDashboard.tsx`
- `M` `src/app/pages/hr/setting/KPISetting.tsx`
- `M` `src/app/pages/shared/PerformanceAppraisalSummary.tsx`
- `M` `src/app/pages/supervisor/ManagementInterviewCheckIn.tsx`
- `M` `src/app/pages/supervisor/interviewScheduleStore.ts`
- `M` `src/app/pages/supervisor/managementInterviewScoreStore.ts`
- `M` `src/app/pages/supervisor/monitoring/ManagementInterviewMonitoring.tsx`
- `M` `src/app/pages/supervisor/setting/KPISetting.tsx`
- `M` `src/app/services/supabaseClient.ts`

### 2026-12-05 — `d5504ca` — Refine Sub KPI (2-6, % unit, Excel sync), upload format validation, MI cancelled delete, Data Sync & User Management columns

- `M` `api/pa-sync.js`
- `M` `docs/BATCH_UPDATE_V5_CHECKLIST.md`
- `M` `src/app/components/KPITableView.tsx`
- `M` `src/app/components/SettingApprovalDrawer.tsx`
- `M` `src/app/pages/employee/KPIPage.tsx`
- `M` `src/app/pages/hr/setting/KPISetting.tsx`
- `M` `src/app/pages/hr/settings/DataSync.tsx`
- `M` `src/app/pages/hr/settings/UserManagement.tsx`
- `M` `src/app/pages/supervisor/ManagementInterviewCheckIn.tsx`
- `M` `src/app/pages/supervisor/interviewScheduleStore.ts`
- `M` `src/app/pages/supervisor/setting/KPISetting.tsx`
- `M` `src/app/services/supabaseClient.ts`
- `M` `supabase/functions/server/mainAppRoutes.tsx`

### 2026-12-05 — `e7d7e95` — Allow editing draft KPI tracking months

- `M` `docs/BATCH_UPDATE_V5_CHECKLIST.md`
- `M` `src/app/pages/employee/KPIPage.tsx`

### 2026-12-05 — `fd148ec` — Show managerial approver evaluations

- `M` `docs/BATCH_UPDATE_V5_CHECKLIST.md`
- `M` `src/app/components/ReviewDrawer.tsx`
- `M` `src/app/pages/employee/AppraisalForm.tsx`
- `M` `src/app/pages/supervisor/ManagerialSkillCheckIn.tsx`

### 2026-12-05 — `f88acce` — Apply stabilize KPI tolerance

- `M` `docs/BATCH_UPDATE_V5_CHECKLIST.md`
- `M` `src/app/components/KPITableView.tsx`
- `M` `src/app/pages/employee/KPIPage.tsx`
- `M` `src/app/utils/kpiNumberAndPeriod.ts`
- `A` `src/app/utils/kpiStabilize.test.mjs`

### 2026-12-05 — `f7ccf93` — Update KPI color ranking and achievement

- `M` `docs/BATCH_UPDATE_V5_CHECKLIST.md`
- `M` `src/app/pages/employee/KPIPage.tsx`
- `M` `src/app/pages/supervisor/setting/KPISetting.tsx`
- `A` `src/app/utils/kpiColorBand.test.mjs`
- `M` `src/app/utils/kpiNumberAndPeriod.ts`

### 2026-12-05 — `a65cf98` — Prepare submitted KPI month selection

- `M` `docs/BATCH_UPDATE_V5_CHECKLIST.md`
- `A` `src/app/utils/kpiSubmittedMonth.test.mjs`
- `A` `src/app/utils/kpiSubmittedMonth.ts`

### 2026-12-05 — `6deb2b6` — Add news ratio calculation primitives

- `M` `docs/BATCH_UPDATE_V5_CHECKLIST.md`
- `A` `src/app/utils/kpiNewsRatio.test.mjs`
- `A` `src/app/utils/kpiNewsRatio.ts`

### 2026-12-05 — `19360ad` — Connect Nilai Akhir submitted snapshots, single-field News Ratio, and decimal achievement sync for Vercel deploy

- `M` `docs/BATCH_UPDATE_V5_CHECKLIST.md`
- `M` `src/app/components/KPITableView.tsx`
- `M` `src/app/pages/employee/KPIPage.tsx`
- `M` `src/app/pages/hr/settings/masterKpiStore.ts`
- `M` `src/app/pages/shared/appraisalWorkflowStore.ts`
- `M` `src/app/pages/staff/StaffMyPA.tsx`
- `M` `src/app/pages/supervisor/setting/KPISetting.tsx`
- `M` `src/app/store/kpiBusinessWorkflowStore.ts`
- `M` `src/app/store/rsupPersonalSectionAStore.ts`
- `M` `src/app/utils/kpiNewsRatio.ts`
- `M` `src/app/utils/kpiSubmittedMonth.ts`

### 2026-12-05 — `c172466` — Adjust Director, GM, VGM KPI/RCA and KPI Business approval workflows

- `M` `api/pa-sync.js`
- `M` `src/app/components/KpiMonthlyApprovalBar.tsx`
- `M` `src/app/components/ModuleApprovalStatusBar.tsx`
- `M` `src/app/components/ReviewDrawer.tsx`
- `M` `src/app/components/SettingApprovalDrawer.tsx`
- `M` `src/app/pages/employee/KPIPage.tsx`
- `M` `src/app/pages/employee/RCAPage.tsx`
- `M` `src/app/pages/hr/Approvals.tsx`
- `M` `src/app/pages/hr/monitoring/KPIMonitoring.tsx`
- `M` `src/app/pages/hr/setting/KPISetting.tsx`
- `M` `src/app/pages/hr/settings/UserManagement.tsx`
- `M` `src/app/pages/shared/appraisalWorkflowStore.ts`
- `M` `src/app/pages/shared/approvalsStore.ts`
- `M` `src/app/pages/supervisor/Approvals.tsx`
- `M` `src/app/pages/supervisor/Dashboard.tsx`
- `M` `src/app/pages/supervisor/monitoring/KPIMonitoring.tsx`
- `M` `src/app/pages/supervisor/setting/KPISetting.tsx`
- `M` `src/app/services/supabaseClient.ts`
- `M` `src/app/store/authStore.ts`
- `A` `src/app/store/kpiApprovalFlows.test.mjs`
- `M` `src/app/store/kpiBusinessWorkflowStore.ts`
- `M` `src/app/store/kpiTrackingEditStore.ts`
- `M` `src/app/store/notificationStore.ts`
- `M` `src/app/store/transactionCancelStore.ts`
- `M` `supabase/functions/server/mainAppRoutes.tsx`

### 2026-12-05 — `01acbad` — Add Change Password auto-logout, Feedback notifications, KPI Business/Sub KPI enhancements, and live Cycle Management with multi-year history

- `A` `src/app/components/AppraisalCycleYearShell.tsx`
- `A` `src/app/components/ChangePasswordModal.tsx`
- `M` `src/app/components/KPITableView.tsx`
- `M` `src/app/components/Layout.tsx`
- `M` `src/app/components/SettingApprovalDrawer.tsx`
- `M` `src/app/components/Topbar.tsx`
- `M` `src/app/pages/LoginPage.tsx`
- `M` `src/app/pages/employee/KPIPage.tsx`
- `M` `src/app/pages/hr/CycleManagement.tsx`
- `M` `src/app/pages/hr/setting/KPISetting.tsx`
- `M` `src/app/pages/shared/CycleHistory.tsx`
- `M` `src/app/pages/shared/FeedbackPage.tsx`
- `M` `src/app/pages/shared/ViewProfile.tsx`
- `M` `src/app/pages/staff/StaffMyPA.tsx`
- `M` `src/app/pages/supervisor/MyPerformanceAppraisal.tsx`
- `M` `src/app/pages/supervisor/setting/KPISetting.tsx`
- `M` `src/app/store/appFeedbackStore.ts`
- `A` `src/app/store/batchFeaturesV729.test.mjs`
- `A` `src/app/store/cycleStore.ts`
- `M` `src/app/store/rsupPersonalSectionAStore.ts`
- `A` `src/app/utils/kpiSubFormat.ts`

### 2026-12-05 — `639bad2` — Re-export password helpers from authStore and clean up Topbar imports

- `M` `src/app/components/Topbar.tsx`
- `M` `src/app/store/authStore.ts`

### 2026-12-05 — `0f9f6c7` — Update profile photo popup, KPI/SMART header collapse, table toolbars, and dynamic KPI Group Scope/Cascading masters

- `M` `src/app/components/AppraisalCycleYearShell.tsx`
- `M` `src/app/context/sidebarTranslations.ts`
- `M` `src/app/pages/employee/KPIPage.tsx`
- `M` `src/app/pages/employee/SMARTGoals.tsx`
- `M` `src/app/pages/hr/setting/KPISetting.tsx`
- `M` `src/app/pages/hr/settings/MasterKPI.tsx`
- `M` `src/app/pages/hr/settings/masterKpiStore.ts`
- `M` `src/app/pages/shared/ViewProfile.tsx`
- `M` `src/app/pages/supervisor/SmartGoalsCheckIn.tsx`
- `M` `src/app/pages/supervisor/setting/CopyKpiFromSourceModal.tsx`
- `M` `src/app/pages/supervisor/setting/KPISetting.tsx`
- `A` `src/app/store/batchFeaturesV731.test.mjs`

### 2026-12-05 — `e84ad20` — Fix Vite HMR send-before-connect error and isolate AppraisalYearContext Fast Refresh boundary

- `M` `src/app/components/AppraisalCycleYearShell.tsx`
- `A` `src/app/components/appraisalYearContext.ts`
- `M` `src/app/pages/employee/KPIPage.tsx`
- `M` `src/app/pages/employee/SMARTGoals.tsx`
- `M` `src/app/pages/supervisor/SmartGoalsCheckIn.tsx`
- `M` `src/app/pages/supervisor/setting/KPISetting.tsx`
- `M` `vite.config.ts`

### 2026-12-06 — `10ad650` — Align VGM and GM SMART Goals Setting & Measurement approval flow with KPI Personal (ICF Validate -> AP1 -> AP2 -> Validated)

- `M` `src/app/components/ReviewDrawer.tsx`
- `M` `src/app/components/SettingApprovalDrawer.tsx`
- `M` `src/app/pages/employee/SMARTGoals.tsx`
- `M` `src/app/pages/hr/AnalyticsDashboard.tsx`
- `M` `src/app/pages/hr/monitoring/SmartGoalsMonitoring.tsx`
- `M` `src/app/pages/shared/PerformanceAppraisalSummary.tsx`
- `M` `src/app/pages/supervisor/Dashboard.tsx`
- `M` `src/app/pages/supervisor/SmartGoalsCheckIn.tsx`
- `M` `src/app/pages/supervisor/monitoring/SmartGoalsMonitoring.tsx`
- `M` `src/app/store/approverReminderStore.ts`
- `M` `src/app/store/authStore.ts`
- `M` `src/app/store/kpiApprovalFlows.test.mjs`

### 2026-12-06 — `3a45ba5` — Refresh user action icons and session greeting dialogs

- `M` `src/app/components/SessionGreetingModals.tsx`
- `M` `src/app/pages/hr/settings/UserManagement.tsx`

### 2026-12-07 — `35b8551` — Update employee analytics labels and ivory greeting dialogs

- `M` `src/app/components/SessionGreetingModals.tsx`
- `M` `src/app/context/LangContext.tsx`
- `M` `src/app/pages/hr/AnalyticsDashboard.tsx`

### 2026-12-07 — `cde2a40` — Update analytics labels and greeting backgrounds

- `M` `src/app/components/SessionGreetingModals.tsx`
- `M` `src/app/context/LangContext.tsx`
- `M` `src/app/pages/hr/AnalyticsDashboard.tsx`

### 2026-12-09 — `5141160` — Update KPI Unit checker, Management Interview, SMART Goals Measurement flow, Summary, KPI Tracking & Sub KPI polaritas

- `M` `src/app/components/KPITableView.tsx`
- `M` `src/app/components/ModuleApprovalStatusBar.tsx`
- `M` `src/app/components/Sidebar.tsx`
- `M` `src/app/data/mockEmployees.ts`
- `M` `src/app/pages/employee/KPIPage.tsx`
- `M` `src/app/pages/hr/AnalyticsDashboard.tsx`
- `M` `src/app/pages/hr/YearEndVerification.tsx`
- `M` `src/app/pages/hr/setting/KPISetting.tsx`
- `M` `src/app/pages/hr/settings/UserManagement.tsx`
- `M` `src/app/pages/shared/PerformanceAppraisalSummary.tsx`
- `M` `src/app/pages/shared/appraisalWorkflowStore.ts`
- `M` `src/app/pages/supervisor/ManagementInterviewCheckIn.tsx`
- `M` `src/app/pages/supervisor/SmartGoalsCheckIn.tsx`
- `M` `src/app/pages/supervisor/managementInterviewScoreStore.ts`
- `M` `src/app/pages/supervisor/monitoring/ManagementInterviewMonitoring.tsx`
- `M` `src/app/pages/supervisor/setting/KPISetting.tsx`
- `M` `src/app/store/authStore.ts`
- `M` `src/app/store/kpiApprovalFlows.test.mjs`
- `M` `src/app/store/notificationStore.ts`
- `M` `src/app/utils/kpiSubFormat.ts`

### 2026-12-09 — `9208f56` — Fix analytics crash and project approval visibility

- `M` `src/app/pages/hr/AnalyticsDashboard.tsx`
- `M` `src/app/store/projectStore.ts`

### 2026-12-09 — `dde371b` — Start English translation of shell and profile

- `A` `docs/TRANSLATE_EN_PROGRESS.md`
- `A` `scripts/find-untranslated.mjs`
- `M` `src/app/components/Topbar.tsx`
- `M` `src/app/context/LangContext.tsx`
- `M` `src/app/context/sidebarTranslations.ts`
- `A` `src/app/context/translationDictionary.test.mjs`
- `M` `src/app/pages/shared/ViewProfile.tsx`

### 2026-12-09 — `1b98070` — Translate profile details and password modal

- `M` `docs/TRANSLATE_EN_PROGRESS.md`
- `M` `src/app/components/ChangePasswordModal.tsx`
- `M` `src/app/context/LangContext.tsx`
- `M` `src/app/pages/shared/ViewProfile.tsx`

### 2026-12-10 — `05cd923` — Fix analytics cards growing on sidebar resize

- `M` `src/app/pages/hr/AnalyticsDashboard.tsx`

### 2026-12-10 — `d2bf159` — Restore stable analytics card motion

- `M` `src/app/pages/hr/AnalyticsDashboard.tsx`

### 2026-12-10 — `140b143` — Align measurement headers and approval cards

- `M` `src/app/components/AppraisalCycleYearShell.tsx`
- `M` `src/app/components/ModuleApprovalStatusBar.tsx`
- `M` `src/app/pages/employee/AppraisalForm.tsx`
- `M` `src/app/pages/employee/RCAPage.tsx`
- `M` `src/app/pages/shared/ProjectOutsideCombinedPage.tsx`
- `M` `src/app/pages/supervisor/InterDepartmentFeedback.tsx`
- `M` `src/app/pages/supervisor/ManagerialSkillCheckIn.tsx`

### 2026-12-10 — `033cf07` — Show monthly KPI targets in approval views

- `M` `src/app/components/KPITableView.tsx`
- `A` `src/app/components/KpiMonthlyTargetDrawer.tsx`
- `M` `src/app/components/ReviewDrawer.tsx`
- `M` `src/app/components/SettingApprovalDrawer.tsx`
- `M` `src/app/pages/hr/setting/KPISetting.tsx`

### 2026-12-10 — `57f4ae6` — Protect master KPI Excel round trips

- `M` `src/app/pages/hr/settings/MasterKPI.tsx`
- `A` `src/app/pages/hr/settings/masterKpiExcel.ts`
- `M` `src/app/pages/supervisor/setting/KPISetting.tsx`

### 2026-12-10 — `e749a18` — Align executive and KPI business approval flows

- `M` `src/app/components/ModuleApprovalStatusBar.tsx`
- `M` `src/app/components/SettingApprovalDrawer.tsx`
- `M` `src/app/pages/hr/setting/KPISetting.tsx`
- `M` `src/app/pages/shared/appraisalWorkflowStore.ts`
- `M` `src/app/pages/shared/approvalsStore.ts`
- `M` `src/app/pages/supervisor/Dashboard.tsx`
- `M` `src/app/store/approverReminderStore.ts`
- `M` `src/app/store/authStore.ts`
- `M` `src/app/store/kpiApprovalFlows.test.mjs`
- `M` `src/app/store/kpiBusinessWorkflowStore.ts`
- `M` `src/app/store/notificationStore.ts`

### 2026-12-10 — `840fbe1` — Add default KPI tabs by executive groupings and Director KPI Group checklist

- `M` `api/pa-sync.js`
- `M` `src/app/components/Sidebar.tsx`
- `M` `src/app/pages/hr/setting/KPISetting.tsx`
- `M` `src/app/pages/hr/settings/UserManagement.tsx`
- `M` `src/app/store/authStore.ts`
- `M` `src/app/store/kpiApprovalFlows.test.mjs`
- `M` `src/app/store/rsupPersonalSectionAStore.ts`
- `M` `supabase/functions/server/mainAppRoutes.tsx`

### 2026-12-10 — `f6074d4` — Add Sambu min SMART Goals setup and update Management Interview rules

- `M` `src/app/pages/employee/SMARTGoals.tsx`
- `M` `src/app/pages/hr/ModuleActivation.tsx`
- `M` `src/app/pages/hr/monitoring/ManagementInterviewMonitoring.tsx`
- `M` `src/app/pages/supervisor/ManagementInterviewCheckIn.tsx`
- `M` `src/app/pages/supervisor/interviewScheduleStore.ts`
- `M` `src/app/pages/supervisor/managementInterviewScoreStore.ts`
- `M` `src/app/routes.tsx`
- `M` `src/app/store/kpiApprovalFlows.test.mjs`

### 2026-12-10 — `904758e` — Align project approval and monitoring columns

- `M` `src/app/components/ModuleApprovalStatusBar.tsx`
- `M` `src/app/pages/hr/monitoring/AppraisalFormMonitoring.tsx`
- `M` `src/app/pages/hr/monitoring/KPIMonitoring.tsx`
- `M` `src/app/pages/hr/monitoring/ManagerialSkillMonitoring.tsx`

### 2026-12-10 — `8f8cde6` — Add KPI setting and RCA views to monitoring

- `A` `src/app/components/MonitoringKpiViewDialog.tsx`
- `M` `src/app/components/SettingApprovalDrawer.tsx`
- `M` `src/app/pages/hr/monitoring/KPIMonitoring.tsx`
- `M` `src/app/pages/supervisor/monitoring/KPIMonitoring.tsx`

### 2026-12-10 — `7cf844a` — Add list formatting for revision notes

- `M` `src/app/components/ApproverNotesHistory.tsx`
- `M` `src/app/components/FeedbackApprovalDrawer.tsx`
- `M` `src/app/components/KpiTrackingEditReviewDrawer.tsx`
- `M` `src/app/components/ModuleApprovalStatusBar.tsx`
- `M` `src/app/components/ReviewDrawer.tsx`
- `A` `src/app/components/RevisionNoteEditor.tsx`
- `M` `src/app/components/SettingApprovalDrawer.tsx`
- `M` `src/app/pages/bod/CalibrationSettingApproval.tsx`
- `M` `src/app/pages/employee/KPIPage.tsx`
- `M` `src/app/pages/hr/AnalyticsDashboard.tsx`
- `M` `src/app/pages/hr/setting/KPISetting.tsx`
- `M` `src/app/pages/supervisor/SmartGoalsApproverReview.tsx`
- `M` `src/app/pages/supervisor/setting/KPISetting.tsx`

### 2026-12-10 — `1c26721` — Show monthly targets on submitted owner KPIs

- `M` `src/app/pages/employee/KPIPage.tsx`
- `M` `src/app/pages/supervisor/setting/KPISetting.tsx`

### 2026-12-10 — `851693d` — Unify monthly KPI target details

- `M` `src/app/components/AppraisalCycleYearShell.tsx`
- `M` `src/app/components/KPITableView.tsx`
- `M` `src/app/components/KpiMonthlyTargetDrawer.tsx`
- `M` `src/app/components/SettingApprovalDrawer.tsx`
- `M` `src/app/pages/employee/KPIPage.tsx`
- `M` `src/app/pages/hr/setting/KPISetting.tsx`
- `M` `src/app/pages/hr/settings/MasterKPI.tsx`
- `M` `src/app/pages/shared/PerformanceAppraisalSummary.tsx`
- `M` `src/app/pages/supervisor/setting/KPISetting.tsx`

### 2026-12-10 — `5174bea` — Add yearly master KPI format history

- `M` `src/app/pages/hr/settings/MasterKPI.tsx`
- `A` `src/app/pages/hr/settings/masterKpiArchive.ts`
- `M` `src/app/pages/supervisor/setting/KPISetting.tsx`
- `M` `src/app/store/batchFeaturesV729.test.mjs`
- `M` `src/app/store/cycleStore.ts`

### 2026-12-10 — `df5759f` — Import monthly targets in master KPI Excel

- `M` `src/app/pages/hr/settings/MasterKPI.tsx`
- `A` `src/app/pages/hr/settings/masterKpiExcel.test.mjs`
- `M` `src/app/pages/hr/settings/masterKpiExcel.ts`
- `M` `src/app/pages/supervisor/setting/KPISetting.tsx`

## Indeks file ke perubahan

Cari path file, kemudian gunakan hash untuk menemukan judul perubahan pada bagian sebelumnya.

- `api/pa-sync.js` — `d3a217f`, `bc4d96f`, `56789b5`, `d5504ca`, `c172466`, `840fbe1`
- `docs/BATCH_UPDATE_V4_CHECKLIST.md` — `d3a217f`, `bc4d96f`, `56789b5`
- `docs/BATCH_UPDATE_V5_CHECKLIST.md` — `5ded0f7`, `d5504ca`, `e7d7e95`, `fd148ec`, `f88acce`, `f7ccf93`, `a65cf98`, `6deb2b6`, `19360ad`
- `docs/TRANSLATE_EN_PROGRESS.md` — `dde371b`, `1b98070`
- `scripts/find-untranslated.mjs` — `dde371b`
- `src/app/components/AppraisalCycleYearShell.tsx` — `01acbad`, `0f9f6c7`, `e84ad20`, `140b143`, `851693d`
- `src/app/components/ApproverNotesHistory.tsx` — `7cf844a`
- `src/app/components/ChangePasswordModal.tsx` — `01acbad`, `1b98070`
- `src/app/components/FeedbackApprovalDrawer.tsx` — `7cf844a`
- `src/app/components/KPITableView.tsx` — `5ded0f7`, `d5504ca`, `f88acce`, `19360ad`, `01acbad`, `5141160`, `033cf07`, `851693d`
- `src/app/components/KpiMonthlyApprovalBar.tsx` — `c172466`
- `src/app/components/KpiMonthlyTargetDrawer.tsx` — `033cf07`, `851693d`
- `src/app/components/KpiTrackingEditReviewDrawer.tsx` — `7cf844a`
- `src/app/components/Layout.tsx` — `01acbad`
- `src/app/components/ModuleApprovalStatusBar.tsx` — `c172466`, `5141160`, `140b143`, `e749a18`, `904758e`, `7cf844a`
- `src/app/components/MonitoringKpiViewDialog.tsx` — `8f8cde6`
- `src/app/components/ReviewDrawer.tsx` — `fd148ec`, `c172466`, `10ad650`, `033cf07`, `7cf844a`
- `src/app/components/RevisionNoteEditor.tsx` — `7cf844a`
- `src/app/components/SessionGreetingModals.tsx` — `3a45ba5`, `35b8551`, `cde2a40`
- `src/app/components/SettingApprovalDrawer.tsx` — `5ded0f7`, `d5504ca`, `c172466`, `01acbad`, `10ad650`, `033cf07`, `e749a18`, `8f8cde6`, `7cf844a`, `851693d`
- `src/app/components/Sidebar.tsx` — `56789b5`, `5ded0f7`, `5141160`, `840fbe1`
- `src/app/components/Topbar.tsx` — `01acbad`, `639bad2`, `dde371b`
- `src/app/components/appraisalYearContext.ts` — `e84ad20`
- `src/app/context/LangContext.tsx` — `5ded0f7`, `35b8551`, `cde2a40`, `dde371b`, `1b98070`
- `src/app/context/sidebarTranslations.ts` — `5ded0f7`, `0f9f6c7`, `dde371b`
- `src/app/context/translationDictionary.test.mjs` — `dde371b`
- `src/app/data/mockEmployees.ts` — `5141160`
- `src/app/pages/LoginPage.tsx` — `01acbad`
- `src/app/pages/bod/CalibrationSettingApproval.tsx` — `7cf844a`
- `src/app/pages/employee/AppraisalForm.tsx` — `fd148ec`, `140b143`
- `src/app/pages/employee/KPIPage.tsx` — `d3a217f`, `25ce778`, `5ded0f7`, `d5504ca`, `e7d7e95`, `f88acce`, `f7ccf93`, `19360ad`, `c172466`, `01acbad`, `0f9f6c7`, `e84ad20`, `5141160`, `7cf844a`, `1c26721`, `851693d`
- `src/app/pages/employee/RCAPage.tsx` — `c172466`, `140b143`
- `src/app/pages/employee/SMARTGoals.tsx` — `0f9f6c7`, `e84ad20`, `10ad650`, `f6074d4`
- `src/app/pages/hr/AnalyticsDashboard.tsx` — `5ded0f7`, `10ad650`, `35b8551`, `cde2a40`, `5141160`, `9208f56`, `05cd923`, `d2bf159`, `7cf844a`
- `src/app/pages/hr/Approvals.tsx` — `c172466`
- `src/app/pages/hr/CycleManagement.tsx` — `01acbad`
- `src/app/pages/hr/ModuleActivation.tsx` — `f6074d4`
- `src/app/pages/hr/YearEndVerification.tsx` — `5141160`
- `src/app/pages/hr/monitoring/AppraisalFormMonitoring.tsx` — `904758e`
- `src/app/pages/hr/monitoring/KPIMonitoring.tsx` — `c172466`, `904758e`, `8f8cde6`
- `src/app/pages/hr/monitoring/ManagementInterviewMonitoring.tsx` — `f6074d4`
- `src/app/pages/hr/monitoring/ManagerialSkillMonitoring.tsx` — `904758e`
- `src/app/pages/hr/monitoring/SmartGoalsMonitoring.tsx` — `10ad650`
- `src/app/pages/hr/setting/KPISetting.tsx` — `d3a217f`, `5ded0f7`, `d5504ca`, `c172466`, `01acbad`, `0f9f6c7`, `5141160`, `033cf07`, `e749a18`, `840fbe1`, `7cf844a`, `851693d`
- `src/app/pages/hr/settings/AccessManagement.tsx` — `56789b5`
- `src/app/pages/hr/settings/DataSync.tsx` — `d3a217f`, `56789b5`, `d5504ca`
- `src/app/pages/hr/settings/MasterKPI.tsx` — `d3a217f`, `0f9f6c7`, `57f4ae6`, `851693d`, `5174bea`, `df5759f`
- `src/app/pages/hr/settings/MenuManagement.tsx` — `56789b5`
- `src/app/pages/hr/settings/UserManagement.tsx` — `d3a217f`, `d5504ca`, `c172466`, `3a45ba5`, `5141160`, `840fbe1`
- `src/app/pages/hr/settings/masterCompanyStore.ts` — `d3a217f`
- `src/app/pages/hr/settings/masterKpiArchive.ts` — `5174bea`
- `src/app/pages/hr/settings/masterKpiExcel.test.mjs` — `df5759f`
- `src/app/pages/hr/settings/masterKpiExcel.ts` — `57f4ae6`, `df5759f`
- `src/app/pages/hr/settings/masterKpiStore.ts` — `d3a217f`, `bc4d96f`, `19360ad`, `0f9f6c7`
- `src/app/pages/shared/CycleHistory.tsx` — `01acbad`
- `src/app/pages/shared/FeedbackPage.tsx` — `01acbad`
- `src/app/pages/shared/PerformanceAppraisalSummary.tsx` — `5ded0f7`, `10ad650`, `5141160`, `851693d`
- `src/app/pages/shared/ProjectOutsideCombinedPage.tsx` — `140b143`
- `src/app/pages/shared/ViewProfile.tsx` — `01acbad`, `0f9f6c7`, `dde371b`, `1b98070`
- `src/app/pages/shared/appraisalWorkflowStore.ts` — `19360ad`, `c172466`, `5141160`, `e749a18`
- `src/app/pages/shared/approvalsStore.ts` — `c172466`, `e749a18`
- `src/app/pages/staff/EmployeeSettingKPIPage.tsx` — `d3a217f`
- `src/app/pages/staff/StaffMyPA.tsx` — `19360ad`, `01acbad`
- `src/app/pages/supervisor/Approvals.tsx` — `c172466`
- `src/app/pages/supervisor/Dashboard.tsx` — `c172466`, `10ad650`, `e749a18`
- `src/app/pages/supervisor/InterDepartmentFeedback.tsx` — `140b143`
- `src/app/pages/supervisor/ManagementInterviewCheckIn.tsx` — `56789b5`, `5ded0f7`, `d5504ca`, `5141160`, `f6074d4`
- `src/app/pages/supervisor/ManagerialSkillCheckIn.tsx` — `fd148ec`, `140b143`
- `src/app/pages/supervisor/MyPerformanceAppraisal.tsx` — `01acbad`
- `src/app/pages/supervisor/SmartGoalsApproverReview.tsx` — `7cf844a`
- `src/app/pages/supervisor/SmartGoalsCheckIn.tsx` — `0f9f6c7`, `e84ad20`, `10ad650`, `5141160`
- `src/app/pages/supervisor/interviewScheduleStore.ts` — `56789b5`, `5ded0f7`, `d5504ca`, `f6074d4`
- `src/app/pages/supervisor/managementInterviewScoreStore.ts` — `5ded0f7`, `5141160`, `f6074d4`
- `src/app/pages/supervisor/monitoring/KPIMonitoring.tsx` — `c172466`, `8f8cde6`
- `src/app/pages/supervisor/monitoring/ManagementInterviewMonitoring.tsx` — `56789b5`, `5ded0f7`, `5141160`
- `src/app/pages/supervisor/monitoring/SmartGoalsMonitoring.tsx` — `10ad650`
- `src/app/pages/supervisor/setting/CopyKpiFromSourceModal.tsx` — `0f9f6c7`
- `src/app/pages/supervisor/setting/KPISetting.tsx` — `d3a217f`, `5ded0f7`, `d5504ca`, `f7ccf93`, `19360ad`, `c172466`, `01acbad`, `0f9f6c7`, `e84ad20`, `5141160`, `57f4ae6`, `7cf844a`, `1c26721`, `851693d`, `5174bea`, `df5759f`
- `src/app/routes.tsx` — `56789b5`, `f6074d4`
- `src/app/services/supabaseClient.ts` — `d3a217f`, `bc4d96f`, `56789b5`, `5ded0f7`, `d5504ca`, `c172466`
- `src/app/store/appFeedbackStore.ts` — `01acbad`
- `src/app/store/approverReminderStore.ts` — `10ad650`, `e749a18`
- `src/app/store/authStore.ts` — `d3a217f`, `25ce778`, `c172466`, `639bad2`, `10ad650`, `5141160`, `e749a18`, `840fbe1`
- `src/app/store/batchFeaturesV729.test.mjs` — `01acbad`, `5174bea`
- `src/app/store/batchFeaturesV731.test.mjs` — `0f9f6c7`
- `src/app/store/cycleStore.ts` — `01acbad`, `5174bea`
- `src/app/store/kpiApprovalFlows.test.mjs` — `c172466`, `10ad650`, `5141160`, `e749a18`, `840fbe1`, `f6074d4`
- `src/app/store/kpiBusinessWorkflowStore.ts` — `d3a217f`, `bc4d96f`, `25ce778`, `19360ad`, `c172466`, `e749a18`
- `src/app/store/kpiTrackingEditStore.ts` — `c172466`
- `src/app/store/notificationStore.ts` — `c172466`, `5141160`, `e749a18`
- `src/app/store/projectStore.ts` — `9208f56`
- `src/app/store/rsupPersonalSectionAStore.ts` — `19360ad`, `01acbad`, `840fbe1`
- `src/app/store/transactionCancelStore.ts` — `c172466`
- `src/app/utils/kpiColorBand.test.mjs` — `f7ccf93`
- `src/app/utils/kpiNewsRatio.test.mjs` — `6deb2b6`
- `src/app/utils/kpiNewsRatio.ts` — `6deb2b6`, `19360ad`
- `src/app/utils/kpiNumberAndPeriod.ts` — `f88acce`, `f7ccf93`
- `src/app/utils/kpiStabilize.test.mjs` — `f88acce`
- `src/app/utils/kpiSubFormat.ts` — `01acbad`, `5141160`
- `src/app/utils/kpiSubmittedMonth.test.mjs` — `a65cf98`
- `src/app/utils/kpiSubmittedMonth.ts` — `a65cf98`, `19360ad`
- `supabase/functions/server/mainAppRoutes.tsx` — `d3a217f`, `bc4d96f`, `56789b5`, `d5504ca`, `c172466`, `840fbe1`
- `supabase/migrations/202611260001_pa_kpi_business_access_and_tracking.sql` — `d3a217f`, `bc4d96f`
- `vite.config.ts` — `e84ad20`

## Sebelum update/deploy

- Periksa status Git dan rentang commit yang benar-benar akan dirilis, termasuk perubahan lokal yang belum di-commit; jangan reset atau overwrite pekerjaan orang lain.
- Bandingkan versi aplikasi, backend dan migrasi yang sudah berjalan dengan perubahan yang akan dirilis; pastikan backup dan prosedur rollback non-destruktif tersedia.
- Verifikasi kembali build, tes relevan, otorisasi role, sinkronisasi lintas perangkat, approval dan data lama pada lingkungan yang sesuai.
- Jangan mengklaim deployment berhasil tanpa bukti dari proses deploy dan verifikasi aktual.
