import React, { useState, useEffect } from "react";
import { useRouteTab } from "../../../utils/useRouteTab";
import { CheckCircle2, X, RotateCcw, Download, FileSearch, Copy, UserCheck, ShieldCheck, Layers, Paperclip, Eye, SlidersHorizontal, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { EXCEL_THEME, exportStyledXLSX, inferSystemCellStyle, type StyledExcelCell, type StyledExcelMerge } from "../../../utils/excelUtils";
import {
  fetchBusinessKpiLive,
  loadPersistedState,
  mergeKvMapRecord,
  refreshKvKeysFromBackend,
  safeSetLocalJson,
  savePersistedState,
  syncToSupabase,
} from "../../../services/supabaseClient";
import { EvidenceViewerModal } from "../../../components/EvidenceViewerModal";
import { KPITableView } from "../../../components/KPITableView";
import { RevisionNoteEditor, hasRevisionText } from "../../../components/RevisionNoteEditor";
import { ApproverFlowTags } from "../../../components/ApproverFlowTags";
import { KpiMonthlyTargetDrawer, KpiTargetText } from "../../../components/KpiMonthlyTargetDrawer";
import { pushEmployeeNotification } from "../../../store/notificationStore";
import { DualScrollTableContainer } from "../../../components/DualScrollTableContainer";
import {
  canKpiBusinessCheckerHandleScope,
  canUserAccessKpiBusinessChecker,
  canUserValidateHrIcf,
  getActiveUser,
  getAllowedKpiBusinessGroupsForUser,
  getGroupCompaniesForUnit,
  getGroupNameForUnit,
  isAdminOrHrIcfRole,
  isDirectorRoleOrGrouping,
  isGmOrVgmRole,
  isSameCompanyUnit,
  loadManagedUsers,
  RSUP_GROUP_COMPANIES,
  SAMBU_GROUP_COMPANIES,
  useAuthStore,
} from "../../../store/authStore";
import {
  loadKpiValidationChecklist,
  saveKpiValidationChecklist,
  type KpiHierarchyValidationChecklist,
} from "../ModuleActivation";
import { formatSubKpiNumberedTag } from "../../../utils/kpiSubFormat";
import { formatTodayDDMMYYYY } from "../../../utils/dateFormat";
import {
  getAvailableAppraisalYears,
  loadCycleArchiveSnapshot,
  loadCycleManagementState,
} from "../../../store/cycleStore";
import { formatBlockedMonthsBadgeText, isKnownKpiColorBandValue, resolveKpiColorBandMeta } from "../../../utils/kpiNumberAndPeriod";
import {
  MASTER_COMPANY_UPDATED_EVENT,
  getMasterCompanyGroups,
  getMasterCompanyLocations,
  getMasterUnitsByGroupUidOrName,
} from "../settings/masterCompanyStore";
import {
  canViewerApproveKpiUnitStage,
  canViewerCheckKpiUnit,
  canViewerValidateKpiBusiness,
  loadBusinessKpiTrackingSnapshot,
  resolveEffectiveKpiBusinessStage,
  resolveKpiUnitApproverChain,
  transitionKpiBusinessWorkflow,
  type KpiBusinessPhase,
  type KpiBusinessStatusRecord,
} from "../../../store/kpiBusinessWorkflowStore";
import {
  mapStoredSettingRowsToTrackingItems,
  TRACKING_SUB_KPI_TAG_CLASSES,
  type KPIItem,
  type MonthEntry,
} from "../../employee/KPIPage";

// ─── Types ────────────────────────────────────────────────────────────────────

type Polaritas = "Maximize" | "Minimize";
type PageView = "input" | "preview";
type KPITab = "business";

interface KPISetting {
  id: string;
  no: string;
  section: string;
  sectionLabel?: string;
  sectionBobot?: string;
  perspektif: string;
  kpi: string;
  satuan: string;
  formula: string;
  bobot: string;
  definisi: string;
  source: string;
  baseline2025: string;
  target2026: string;
  polaritas: Polaritas;
  detailFormula: string;
  keterangan: string;
  monthlyTargets?: Record<string, string>;
  colorIndicator?: boolean;
  indicatorMode?: "numeric" | "color" | "ratio";
  // Corporate / Business fields
  scope?: string;
  trackingPeriod?: string;
  periodicTargetBlock?: boolean;
  blockedMonths?: number[];
  coo?: string;
  gmVgmIndustry?: string;
  gmVgmPerkebunan?: string;
  gmAsd?: string;
  gmRstm?: string;
  gmGhs?: string;
  cascadingMap?: Record<string, string>;
  hasKpiSub?: boolean;
  kpiSubs?: Array<{ id?: string; name?: string; targetPerMonth?: string; satuan?: string; polaritas?: "Maximize" | "Minimize"; monthlyTargets?: Record<string, string> }>;
}


// ─── Data sets per tab ────────────────────────────────────────────────────────

const CORPORATE_KPI: KPISetting[] = [
  // ── A. Kinerja K3L Terintegrasi (SMK3/HSE) — 15% ──────────────────────────
  { id: "c1a", no: "1a", section: "A", perspektif: "Proses", kpi: "Fatality Accident", satuan: "Kasus/bulan", formula: "Jumlah", bobot: "5%", definisi: "Jumlah kecelakaan kerja yang mengakibatkan kematian pekerja", source: "Laporan Komite K3", baseline2025: "1", target2026: "0", polaritas: "Minimize", detailFormula: "Jumlah kasus kecelakaan kerja (RSUP IND + RSUP PKB + ASD + RSTM + GHS)", keterangan: "", scope: "RSUP Group", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC" },
  { id: "c1b", no: "1b", section: "A", perspektif: "Proses", kpi: "Lost Time Injury", satuan: "Hari/bulan", formula: "Rata-Rata", bobot: "4%", definisi: "Cedera akibat kecelakaan kerja yang menyebabkan pekerja tidak dapat bekerja setidaknya satu shift penuh setelah kejadian tersebut", source: "Laporan Komite K3", baseline2025: "5.873", target2026: "6.948", polaritas: "Minimize", detailFormula: "Jumlah hari hilang akibat LTI (RSUP IND + RSUP PKB + ASD + RSTM + GHS)", keterangan: "", scope: "RSUP Group", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC" },
  { id: "c1c", no: "1c", section: "A", perspektif: "Proses", kpi: "Fire Accident", satuan: "Kasus/bulan", formula: "Jumlah", bobot: "2%", definisi: "Jumlah kebakaran bangunan", source: "Laporan Komite K3", baseline2025: "0", target2026: "0", polaritas: "Minimize", detailFormula: "Jumlah kasus kebakaran bangunan (RSUP IND + RSUP PKB + ASD + RSTM + GHS)", keterangan: "", scope: "RSUP Group", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC" },
  { id: "c1d", no: "1d", section: "A", perspektif: "Proses", kpi: "Karhutla", satuan: "Kasus/bulan", formula: "Jumlah", bobot: "2%", definisi: "Jumlah kebakaran hutan", source: "Laporan Komite K3", baseline2025: "0", target2026: "0", polaritas: "Minimize", detailFormula: "Jumlah kasus kebakaran hutan (RSUP PKB + ASD + RSTM + GHS)", keterangan: "", scope: "RSUP Perkebunan, ASD, RSTM, GHS", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC" },
  { id: "c1e", no: "1e", section: "A", perspektif: "Proses", kpi: "Proper Result", satuan: "%/Kategori", formula: "Nilai Akhir", bobot: "2%", definisi: "Hasil penilaian PROPER (Program Penilaian Peringkat Kinerja Perusahaan dalam Pengelolaan Lingkungan Hidup) yang dikeluarkan oleh KLHK", source: "Laporan LH", baseline2025: "Biru", target2026: "Biru", polaritas: "Maximize", detailFormula: "Pencapaian nilai PROPER di RSUP perkebunan + RSTM + GHS; Biru=100%, Merah=75%, Hitam=0%", keterangan: "", scope: "RSUP Perkebunan, RSTM, GHS", trackingPeriod: "Tahunan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC" },
  { id: "c1f", no: "1f", section: "A", perspektif: "Proses", kpi: "GHG Reduction", satuan: "tonCo2-eq/bulan", formula: "Rata-Rata", bobot: "0%", definisi: "Pengurangan emisi gas rumah kaca yang diukur sebagai indikator kinerja organisasi", source: "Laporan Komite Energy", baseline2025: "230.973", target2026: "219.652", polaritas: "Minimize", detailFormula: "Jumlah Emisi Gas Rumah Kaca (Boiler Biomasa + PLTD + PLTU + Dapur Arang + Alat Berat + Freon)", keterangan: "", scope: "RSUP Industry", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC" },
  { id: "c1g", no: "1g", section: "A", perspektif: "Proses", kpi: "SIMATAG - 0.4m Report", satuan: "%/bulan", formula: "Rata-rata", bobot: "0%", definisi: "Tingkat kepatuhan unit kerja dalam menyusun dan menyampaikan laporan pemantauan muka air tanah gambut dengan ambang batas 0,4 meter sesuai standar format dan jadwal yang ditetapkan", source: "Laporan LH", baseline2025: "100%", target2026: "100%", polaritas: "Minimize", detailFormula: "Rata-rata pencapaian tingkat kepatuhan laporan RSUP Perkebunan + RSTM + GHS", keterangan: "", scope: "RSUP Perkebunan, RSTM, GHS", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC" },
  // ── B. Finansial — 40% ─────────────────────────────────────────────────────
  { id: "c2a", no: "2a", section: "B", perspektif: "Finansial", kpi: "Net Profit (Miliar)", satuan: "Rp/bulan", formula: "Jumlah", bobot: "10%", definisi: "Laba Bersih Perusahaan setelah dikurangi pengeluaran biaya, bunga dan pajak RSUP Group", source: "Laporan Keuangan RSUP Group", baseline2025: "687,3", target2026: "750,0", polaritas: "Maximize", detailFormula: "Jumlah laba bersih perusahaan", keterangan: "", scope: "RSUP Industry", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "FC", gmAsd: "FC", gmRstm: "FC", gmGhs: "FC" },
  { id: "c2b", no: "2b", section: "B", perspektif: "Finansial", kpi: "ROA (Return on Assets)", satuan: "%/bulan", formula: "Rata-Rata", bobot: "5%", definisi: "Rasio keuangan yang mengukur kemampuan perusahaan menghasilkan laba bersih dari total aset yang dimiliki", source: "Laporan Keuangan RSUP Industry", baseline2025: "17,17%", target2026: "15%", polaritas: "Maximize", detailFormula: "Laba bersih / Total Asset x 100%", keterangan: "", scope: "RSUP Industry", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC" },
  { id: "c2c", no: "2c", section: "B", perspektif: "Finansial", kpi: "EBITDA (Miliar)", satuan: "Rp/bulan", formula: "Jumlah", bobot: "10%", definisi: "Laba Bersih Perusahaan sebelum dikurangi pengeluaran biaya, bunga dan pajak RSUP Group", source: "Laporan Keuangan RSUP Group", baseline2025: "1.017", target2026: "1.050", polaritas: "Maximize", detailFormula: "Total EBITDA perusahaan", keterangan: "", scope: "RSUP Industry", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC" },
  { id: "c3a", no: "3a", section: "B", perspektif: "Finansial", kpi: "Overhead Cost (000)", satuan: "Rp/bulan", formula: "Rata-rata", bobot: "3%", definisi: "Biaya tidak langsung yang diperlukan untuk menjalankan operasi perusahaan, tetapi tidak dapat ditelusuri langsung ke produk, layanan, atau aktivitas tertentu", source: "Laporan Keuangan RSUP Group", baseline2025: "142.854.218", target2026: "191.286.313", polaritas: "Minimize", detailFormula: "Jumlah Overhead cost (RSUP IND + RSUP PKB + RSUP ASD + RSTM + GHS)", keterangan: "", scope: "RSUP Group", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC" },
  { id: "c3b", no: "3b", section: "B", perspektif: "Finansial", kpi: "Cost Meat Preparation", satuan: "Rp/kg WM/bulan", formula: "Rata-rata", bobot: "2%", definisi: "Total biaya yang dikeluarkan untuk mempersiapkan daging kepala (meat preparation) sebelum digunakan dalam proses produksi", source: "Laporan Keuangan RSUP Industry (ACC/MPD)", baseline2025: "1.452", target2026: "1.500", polaritas: "Minimize", detailFormula: "Rata-rata cost Meat Preparation per bulan", keterangan: "", scope: "RSUP Industry", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "" },
  { id: "c3c", no: "3c", section: "B", perspektif: "Finansial", kpi: "Cost Utility", satuan: "Rp/kg Kelapa/bulan", formula: "Rata-rata", bobot: "2%", definisi: "Biaya operasional seperti biaya listrik, air, gas, energi lainnya (solar), serta biaya perawatan lainnya", source: "Laporan Keuangan RSUP Industry (ACC/Utility)", baseline2025: "430", target2026: "472", polaritas: "Minimize", detailFormula: "Jumlah cost Utility", keterangan: "", scope: "RSUP Industry", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC" },
  { id: "c3d", no: "3d", section: "B", perspektif: "Finansial", kpi: "Reject Non Process (Kb-A to B)", satuan: "%/bulan", formula: "Rata-rata", bobot: "2%", definisi: "Jumlah kelapa downgrade bukan karena proses produksi, melainkan karena faktor-faktor non-proses seperti kualitas awal, kerusakan fisik, kontaminasi atau kriteria reject lainnya", source: "Laporan MPD + RMD", baseline2025: "13,80%", target2026: "7,50%", polaritas: "Minimize", detailFormula: "Rata-rata jumlah kelapa reject dari Kb-A ke Kb-B", keterangan: "", scope: "RSUP Industry", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC" },
  { id: "c3e", no: "3e", section: "B", perspektif: "Finansial", kpi: "HPP Kelapa RSUP Group - Gabungan", satuan: "Rp/kg/bulan", formula: "Rata-rata", bobot: "2%", definisi: "Total biaya yang dikeluarkan untuk menghasilkan produk berbasis kelapa, mulai dari bahan baku, tenaga kerja, utilitas, hingga overhead", source: "Laporan Keuangan RSUP Perkebunan", baseline2025: "2.849", target2026: "6.794", polaritas: "Minimize", detailFormula: "Nilai HPP Kelapa (RSUP PKB + RSTM + GHS)", keterangan: "", scope: "RSUP Perkebunan, RSTM, GHS", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC" },
  { id: "c3f", no: "3f", section: "B", perspektif: "Finansial", kpi: "HPP Nenas RSUP", satuan: "Rp/butir/bulan", formula: "Rata-rata", bobot: "2%", definisi: "Total biaya yang dikeluarkan untuk menghasilkan produk berbasis nenas, mulai dari bahan baku, tenaga kerja, utilitas hingga overhead", source: "Laporan Keuangan RSUP Perkebunan", baseline2025: "1.776", target2026: "3.804", polaritas: "Minimize", detailFormula: "Nilai HPP Nenas selama periode satu bulan", keterangan: "", scope: "RSUP Perkebunan", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "", gmGhs: "" },
  { id: "c3g", no: "3g", section: "B", perspektif: "Finansial", kpi: "HPP Bibit", satuan: "Rp/bibit/bulan", formula: "Rata-rata", bobot: "2%", definisi: "Total biaya yang dikeluarkan untuk menghasilkan bibit, mulai dari bahan baku, tenaga kerja, utilitas, hingga overhead", source: "Laporan Keuangan RSUP Perkebunan", baseline2025: "41.764", target2026: "45.000", polaritas: "Minimize", detailFormula: "Nilai HPP Bibit selama periode satu bulan", keterangan: "", scope: "RSUP ASD", trackingPeriod: "Bulanan", coo: "", gmVgmIndustry: "", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "" },
  // ── C. Produksi — 30% ──────────────────────────────────────────────────────
  { id: "c4a", no: "4a", section: "C", perspektif: "Proses", kpi: "Coconut Process", satuan: "Butir/bulan", formula: "Jumlah", bobot: "3%", definisi: "Jumlah kelapa utuh yang berhasil diterima selama periode tertentu", source: "Laporan PIC/RMD", baseline2025: "409.930.558", target2026: "460.000.000", polaritas: "Maximize", detailFormula: "Total kelapa yang berhasil diterima dalam setiap periode", keterangan: "", scope: "RSUP Industry", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "CC", gmAsd: "CC", gmRstm: "CC", gmGhs: "CC" },
  { id: "c4b", no: "4b", section: "C", perspektif: "Proses", kpi: "Efficiency White Meat", satuan: "%/bulan", formula: "Rata-Rata", bobot: "3%", definisi: "Efisiensi hasil white meat yang diperoleh dari proses pengolahan kelapa dibandingkan dengan total input kelapa", source: "Laporan MPD", baseline2025: "0,31", target2026: "0,31", polaritas: "Maximize", detailFormula: "Total output white meat / Total olah kelapa utuh", keterangan: "", scope: "MPD", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "" },
  { id: "c4c", no: "4c", section: "C", perspektif: "Proses", kpi: "Efficiency Coconut Water", satuan: "%/bulan", formula: "Rata-Rata", bobot: "3%", definisi: "Efisiensi perolehan coconut water dari proses pengolahan kelapa", source: "Laporan MPD", baseline2025: "0,23", target2026: "0,26", polaritas: "Maximize", detailFormula: "Total output coconut water / Total olah kelapa utuh", keterangan: "", scope: "MPD", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "" },
  { id: "c4d", no: "4d", section: "C", perspektif: "Proses", kpi: "Efficiency Santan", satuan: "%/bulan", formula: "Rata-Rata", bobot: "3%", definisi: "Tingkat efisiensi proses produksi santan dibandingkan dengan target atau standar hasil yang ditetapkan", source: "Laporan WCC", baseline2025: "79,28", target2026: "79,28", polaritas: "Maximize", detailFormula: "Total actual produksi santan / Target", keterangan: "", scope: "WCC", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "" },
  { id: "c5a", no: "5a", section: "C", perspektif: "Proses", kpi: "Pineapple Process", satuan: "pcs/bulan", formula: "Jumlah", bobot: "3%", definisi: "Jumlah buah nanas (butir) yang berhasil diterima selama periode tertentu", source: "Laporan PJD/RMR", baseline2025: "12.952.614", target2026: "17.270.906", polaritas: "Maximize", detailFormula: "Total nenas yang berhasil diterima dalam setiap periode", keterangan: "", scope: "RSUP Industry", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "CC", gmAsd: "CC", gmRstm: "", gmGhs: "" },
  { id: "c5b", no: "5b", section: "C", perspektif: "Proses", kpi: "Efficiency Pineapple Meat (PSP+PJC)", satuan: "%/bulan", formula: "Rata-Rata", bobot: "3%", definisi: "Tingkat efisiensi proses produksi santan dibandingkan dengan target atau standar hasil yang ditetapkan", source: "Laporan PSP + PJC", baseline2025: "52,76", target2026: "52,95", polaritas: "Maximize", detailFormula: "Rata-rata efficiency pineapple meat (PSP & PJC)", keterangan: "", scope: "RSUP Industry", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "" },
  { id: "c6a", no: "6a", section: "C", perspektif: "Proses", kpi: "Coconut Production (Grade A+B)", satuan: "kg/Bulan", formula: "Jumlah", bobot: "3%", definisi: "Total produksi atau panen kelapa Grade A dan B sesuai target yang direncanakan", source: "Laporan Grade", baseline2025: "15.552.425", target2026: "19.868.034", polaritas: "Maximize", detailFormula: "Jumlah panen kelapa Grade A dan B / Target panen kelapa", keterangan: "", scope: "RSUP Perkebunan, GHS, RSTM", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "" },
  { id: "c6b", no: "6b", section: "C", perspektif: "Proses", kpi: "Pineapple Production (Grade N1-N5)", satuan: "butir/Bulan", formula: "Jumlah", bobot: "3%", definisi: "Total produksi atau panen nanas Grade N1 sampai N5 sesuai target yang direncanakan", source: "Laporan Penjualan", baseline2025: "10.659.453", target2026: "13.168.567", polaritas: "Maximize", detailFormula: "Jumlah Panen Nanas Grade N1-N5 / target panen nenas", keterangan: "", scope: "RSUP Perkebunan", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "" },
  { id: "c7", no: "7", section: "C", perspektif: "Proses", kpi: "Replanting RSUP PKB, ASD dan GHS", satuan: "ha/bulan", formula: "Rata-Rata", bobot: "3%", definisi: "Luas area kelapa yang telah di replanting sesuai target yang direncanakan", source: "Laporan RSUP PKB, ASD, GHS", baseline2025: "1.226,50", target2026: "2.473,20", polaritas: "Maximize", detailFormula: "Realisasi luas area yang telah di replanting / Target area replanting", keterangan: "", scope: "RSUP Perkebunan, RSUP ASD, GHS", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "", gmVgmPerkebunan: "CC", gmAsd: "CC", gmRstm: "CC", gmGhs: "CC" },
  { id: "c8", no: "8", section: "C", perspektif: "Proses", kpi: "Coconut Fertilizer Application (TM & TBM)", satuan: "kg/Bulan", formula: "Rata-rata", bobot: "3%", definisi: "Tingkat realisasi pemupukan kelapa sesuai standar direkomendasikan oleh ASD", source: "Laporan ASD", baseline2025: "N/A", target2026: "4.610.094", polaritas: "Maximize", detailFormula: "Realisasi area pemupukan kelapa yang berhasil dilakukan / Target rekomendasi dari ASD", keterangan: "", scope: "RSUP Perkebunan", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "" },
  // ── D. Be Employer of Choices — 9% ────────────────────────────────────────
  { id: "c9a", no: "9a", section: "D", perspektif: "Learning & Growth", kpi: "Employee Turn Over", satuan: "Jumlah", formula: "Nilai Akhir", bobot: "3%", definisi: "Jumlah karyawan keluar dibandingkan total karyawan aktif dalam periode tertentu", source: "Laporan HRD", baseline2025: "937", target2026: "837", polaritas: "Minimize", detailFormula: "Jumlah karyawan keluar pada periode tertentu", keterangan: "", scope: "RSUP Group", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "FC", gmAsd: "FC", gmRstm: "FC", gmGhs: "FC" },
  { id: "c9b", no: "9b", section: "D", perspektif: "Learning & Growth", kpi: "Employee Engagement Score", satuan: "%/Tahun", formula: "Nilai Akhir", bobot: "2%", definisi: "Mengukur tingkat keterikatan emosional, komitmen, motivasi, dan kepuasan karyawan terhadap pekerjaan dan organisasi", source: "Laporan HRD", baseline2025: "83%", target2026: "84%", polaritas: "Maximize", detailFormula: "(Jumlah skor aktual / jumlah skor maksimal) x 100%", keterangan: "", scope: "RSUP Group", trackingPeriod: "Tahunan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC" },
  { id: "c9c", no: "9c", section: "D", perspektif: "Learning & Growth", kpi: "MT For Industry & Plantations", satuan: "Batch", formula: "Nilai Akhir", bobot: "2%", definisi: "Jumlah Batch TMT yang berhasil dijalankan dalam satu tahun", source: "Laporan HRD", baseline2025: "5", target2026: "6", polaritas: "Maximize", detailFormula: "Jumlah MT Perkebunan + Jumlah MT Industri", keterangan: "", scope: "RSUP Group", trackingPeriod: "Tahunan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC" },
  { id: "c9d", no: "9d", section: "D", perspektif: "Learning & Growth", kpi: "Hard & Soft Skill Training", satuan: "Jumlah", formula: "Nilai Akhir", bobot: "2%", definisi: "Jumlah training yang dilaksanakan dalam satu tahun", source: "Laporan HRD", baseline2025: "1.758", target2026: "1.722", polaritas: "Maximize", detailFormula: "Jumlah Training Perkebunan + Jumlah Training Industri", keterangan: "", scope: "RSUP Group", trackingPeriod: "Tahunan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC" },
  // ── E. Be Partner of Choices — 6% ─────────────────────────────────────────
  { id: "c10a", no: "10a", section: "E", perspektif: "Customer", kpi: "Customer Complain", satuan: "Kasus/bulan", formula: "Jumlah", bobot: "2%", definisi: "Jumlah kasus ketidakpuasan pelanggan terhadap produk, layanan, atau pengalaman yang diterima konsumen", source: "Laporan QA", baseline2025: "11", target2026: "8", polaritas: "Minimize", detailFormula: "Jumlah complaint dari pelanggan yang diterima perusahaan", keterangan: "", scope: "RSUP Industry", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "" },
  { id: "c10b", no: "10b", section: "E", perspektif: "Customer", kpi: "Customer Incidents >50jt", satuan: "Jumlah", formula: "Jumlah", bobot: "2%", definisi: "Jumlah insiden pelanggan yang berdampak finansial besar (di atas Rp50 juta) dalam periode tertentu", source: "Laporan QA", baseline2025: "1", target2026: "0", polaritas: "Minimize", detailFormula: "Jumlah Customer Incidents dengan nilai kerugian > Rp50.000.000", keterangan: "", scope: "RSUP Industry", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "" },
  { id: "c11", no: "11", section: "E", perspektif: "Customer", kpi: "3rd Party Certification", satuan: "Nilai Akhir", formula: "Nilai Akhir", bobot: "2%", definisi: "Tingkat kepatuhan dan keberlangsungan sertifikasi dari pihak ketiga yang relevan dengan bisnis perusahaan (seperti ISO, dll)", source: "Laporan QS", baseline2025: "100%", target2026: "100%", polaritas: "Maximize", detailFormula: "Jumlah sertifikasi Perusahaan ≥ Jumlah sertifikasi Industri; Pencapaian = Jumlah Sertifikasi aktif / Jumlah Sertifikasi yang Dipersyaratkan", keterangan: "", scope: "RSUP Group", trackingPeriod: "Tahunan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC" },
  { id: "c12a", no: "12a", section: "E", perspektif: "Customer", kpi: "Pro-Active CSR Program linked to Business Growth", satuan: "Jumlah", formula: "Nilai Akhir", bobot: "0%", definisi: "Persentase program CSR yang secara langsung mendukung pertumbuhan bisnis perusahaan (branding, market access, revenue, dll)", source: "Laporan TRRA", baseline2025: "5", target2026: "4", polaritas: "Maximize", detailFormula: "Jumlah Perusahaan ≥ Jumlah Program CSR yang Terkait Business Growth / Total Program CSR", keterangan: "", scope: "RSUP Perkebunan, GHS, RSTM", trackingPeriod: "Tahunan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC" },
  { id: "c12b", no: "12b", section: "E", perspektif: "Customer", kpi: "10:1 Ratio Positive Over Negative Media", satuan: "Konten/Berita", formula: "Jumlah", bobot: "0%", definisi: "Perbandingan jumlah pemberitaan media positif dibandingkan pemberitaan negatif tentang perusahaan", source: "Laporan Comcom", baseline2025: "6:1", target2026: "6:1", polaritas: "Maximize", detailFormula: "Jumlah Perusahaan ≥ Jumlah Berita Positif / Jumlah Berita Negatif", keterangan: "", scope: "RSUP Group, RSTM", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC" },
  // ── F. Regulatory Compliance — 0% ─────────────────────────────────────────
  { id: "c13a", no: "13a", section: "F", perspektif: "Proses", kpi: "Completed Process HGU RSUP PKB", satuan: "%/Tahun", formula: "Rata Rata", bobot: "0%", definisi: "Persentase penyelesaian proses HGU RSUP PKB sesuai tahapan dan target yang ditentukan dalam satu tahun", source: "Laporan Legal", baseline2025: "100%", target2026: "100%", polaritas: "Minimize", detailFormula: "Total tahapan HGU RSUP PKB yang selesai / Total tahapan HGU RSUP PKB yang Ditargetkan", keterangan: "", scope: "RSUP PKB", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "", gmVgmPerkebunan: "PC", gmAsd: "", gmRstm: "", gmGhs: "" },
  { id: "c13b", no: "13b", section: "F", perspektif: "Proses", kpi: "Completed Process HGU RSTM", satuan: "%/Tahun", formula: "Rata Rata", bobot: "0%", definisi: "Persentase penyelesaian proses pengerjaan HGU RSTM 03 sampai tahap akhir dalam periode satu tahun", source: "Laporan Legal", baseline2025: "100%", target2026: "100%", polaritas: "Minimize", detailFormula: "Total tahapan HGU RSTM 03 yang selesai / Total tahapan HGU RSTM 03 yang Ditargetkan", keterangan: "", scope: "RSTM", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "PC", gmGhs: "" },
  { id: "c14", no: "14", section: "F", perspektif: "Proses", kpi: "SIA/SIO/SILO Compliance", satuan: "%/Tahun", formula: "Jumlah", bobot: "0%", definisi: "Tingkat kepatuhan kepemilikan dan keaktifan SIA, SIO, dan SILO yang wajib dimiliki perusahaan selama satu tahun", source: "Laporan SAP", baseline2025: "51%", target2026: "85%", polaritas: "Minimize", detailFormula: "Jumlah SIA/SIO/SILO yang valid dan aktif / Total SIA/SIO/SILO yang Ditargetkan", keterangan: "", scope: "RSUP Group", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC" },
  { id: "c15a", no: "15a", section: "F", perspektif: "Proses", kpi: "Completed Proses Pelepasan HGU GHS 1", satuan: "%/Tahun", formula: "Nilai Akhir", bobot: "0%", definisi: "Persentase penyelesaian pelepasan HGU GHS 01 sesuai target dan rencana tahunan", source: "Laporan Pertanahan IUP", baseline2025: "75%", target2026: "75%", polaritas: "Minimize", detailFormula: "Tahapan pelepasan HGU GHS 01 yang selesai / Total tahapan pelepasan HGU GHS 01", keterangan: "", scope: "GHS", trackingPeriod: "Tahunan", coo: "FC", gmVgmIndustry: "", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "PC" },
  { id: "c15b", no: "15b", section: "F", perspektif: "Proses", kpi: "Completed Proses HGU IUP", satuan: "%/Tahun", formula: "Nilai Akhir", bobot: "0%", definisi: "Persentase penyelesaian pengurusan IUP dalam lingkup RSUP Perkebunan", source: "Laporan Pertanahan IUP", baseline2025: "0%", target2026: "100%", polaritas: "Minimize", detailFormula: "Total IUP yang Wajib dimiliki / Total IUP Wajib", keterangan: "", scope: "RSUP Perkebunan", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "", gmVgmPerkebunan: "PC", gmAsd: "", gmRstm: "", gmGhs: "" },
  { id: "c15c", no: "15c", section: "F", perspektif: "Proses", kpi: "Completed Proses Hak Guna Usaha seluas 12.946 Ha", satuan: "%/Tahun", formula: "Rata Rata", bobot: "0%", definisi: "Persentase penyelesaian pengurusan Hak Guna Usaha seluas 12.946 Ha", source: "Laporan Legal", baseline2025: "40%", target2026: "100%", polaritas: "Minimize", detailFormula: "Realisasi proses / progress penyelesaian permohonan HGU", keterangan: "", scope: "RSTM", trackingPeriod: "Bulanan", coo: "FC", gmVgmIndustry: "", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "PC", gmGhs: "" },
];


// ─── GM KPI Data (from Format KPI Bisnis RSUP Industri 2026) ─────────────────

const GM_KPI: KPISetting[] = [
  // A. Kinerja K3L Terintegrasi (SMK3/HSE) — 15%
  { id: "gm1a", no: "1a", section: "A", perspektif: "Proses", kpi: "Fire Accident", satuan: "Kasus /bulan", formula: "Jumlah", bobot: "3%", definisi: "Jumlah kebakaran bangunan berdasarkan claim", source: "Laporan SAF", baseline2025: "0", target2026: "0", polaritas: "Minimize", detailFormula: "Jumlah kebakaran perbulan", keterangan: "Base on claim", scope: "RSUP Industry", trackingPeriod: "Bulanan" },
  { id: "gm1b", no: "1b", section: "A", perspektif: "Proses", kpi: "Fatality Accident", satuan: "Kasus /bulan", formula: "Jumlah", bobot: "4%", definisi: "Jumlah kecelakaan kerja yang mengakibatkan kematian pekerja", source: "Laporan SAF", baseline2025: "1", target2026: "0", polaritas: "Minimize", detailFormula: "Jumlah kasus perbulan", keterangan: "", scope: "RSUP Industry", trackingPeriod: "Bulanan" },
  { id: "gm1c", no: "1c", section: "A", perspektif: "Proses", kpi: "Lost Time Injury", satuan: "Hari/bulan", formula: "Rata-Rata", bobot: "5%", definisi: "Cedera akibat kecelakaan kerja yang menyebabkan pekerja tidak dapat bekerja setidaknya satu shift penuh setelah kejadian tersebut", source: "Laporan SAF", baseline2025: "5.474", target2026: "6.567", polaritas: "Minimize", detailFormula: "Jumlah hari hilang akibat kecelakaan kerja (LTI)", keterangan: "Hasil verifikasi CLN & HRD", scope: "RSUP Industry", trackingPeriod: "Bulanan" },
  { id: "gm1d", no: "1d", section: "A", perspektif: "Proses", kpi: "GHG Reduction", satuan: "tonCo2-eq /bulan", formula: "Rata-Rata", bobot: "2%", definisi: "Pengurangan emisi gas rumah kaca yang diukur sebagai indikator kinerja organisasi", source: "Laporan Komite Energy", baseline2025: "230.973", target2026: "219.652", polaritas: "Minimize", detailFormula: "Jumlah Emisi Gas Rumah Kaca (Boiler Biomasa + PLTD + PLTU + Dapur Arang + Alat Berat + Freon)", keterangan: "", scope: "RSUP Industry", trackingPeriod: "Bulanan" },
  // B. Finansial & Cost — 35%
  { id: "gm2a", no: "2a", section: "B", perspektif: "Finansial", kpi: "Net Profit (dalam miliar)", satuan: "Rp Miliar /bulan", formula: "Jumlah", bobot: "10%", definisi: "Laba Bersih Perusahaan setelah dikurangi pengeluaraan biaya, bunga dan pajak RSUP Group", source: "Laporan Keuangan RSUP Industry", baseline2025: "687,25", target2026: "750,00", polaritas: "Maximize", detailFormula: "Jumlah Net Profit per bulan", keterangan: "target yang dilampirkan adalah target setahun", scope: "RSUP Industry", trackingPeriod: "Tahunan" },
  { id: "gm2b", no: "2b", section: "B", perspektif: "Finansial", kpi: "ROA (Return on Assets)", satuan: "% /bulan", formula: "Rata-Rata", bobot: "5%", definisi: "Rasio keuangan yang mengukur kemampuan perusahaan menghasilkan laba bersih dari total aset yang dimiliki", source: "Laporan Keuangan RSUP Industry", baseline2025: "17,17%", target2026: "15%", polaritas: "Maximize", detailFormula: "Jumlah ROA per bulan", keterangan: "", scope: "RSUP Industry", trackingPeriod: "Tahunan" },
  { id: "gm2c", no: "2c", section: "B", perspektif: "Finansial", kpi: "EBITDA (dalam miliar)", satuan: "Rp Miliar /bulan", formula: "Jumlah", bobot: "10%", definisi: "Laba Bersih Perusahaan sebelum dikurangi pengeluaraan biaya, bunga dan pajak RSUP Group", source: "Laporan Keuangan RSUP Industry", baseline2025: "1016,51", target2026: "1050", polaritas: "Maximize", detailFormula: "Jumlah EBITDA per bulan", keterangan: "target yang dilampirkan adalah target setahun", scope: "RSUP Industry", trackingPeriod: "Tahunan" },
  { id: "gm3a", no: "3a", section: "B", perspektif: "Finansial", kpi: "Reject Non Process (Kb-A to B)", satuan: "% /bulan", formula: "Rata-rata", bobot: "2%", definisi: "Jumlah kelapa downgrade bukan karena proses produksi, melainkan karena faktor-faktor non-proses seperti kualitas awal, kerusakan fisik, kontaminasi atau kriteria reject lainnya", source: "Laporan MPD + RMD", baseline2025: "13,80%", target2026: "7,50%", polaritas: "Minimize", detailFormula: "Jumlah kelapa reject dari Kb-A ke Kb-B", keterangan: "", scope: "RSUP Industry", trackingPeriod: "Bulanan" },
  { id: "gm3b", no: "3b", section: "B", perspektif: "Finansial", kpi: "Overhead Cost (000)", satuan: "Rp /bulan", formula: "Jumlah", bobot: "2%", definisi: "Biaya tidak langsung yang diperlukan untuk menjalankan operasi perusahaan, tetapi tidak dapat ditelusuri langsung ke produk, layanan, atau aktivitas tertentu", source: "Laporan Keuangan RSUP Industry", baseline2025: "409.395", target2026: "442.147", polaritas: "Minimize", detailFormula: "Overhead Cost RSUP Perkebunan", keterangan: "target yang dilampirkan adalah target setahun", scope: "RSUP Industry", trackingPeriod: "Bulanan" },
  { id: "gm3c", no: "3c", section: "B", perspektif: "Finansial", kpi: "CAPEX (000)", satuan: "IDR", formula: "Jumlah", bobot: "2%", definisi: "Realisasi belanja modal (Capital Expenditure) untuk proyek pengembangan, peremajaan, dan infrastruktur kebun sesuai ruang lingkup RSUP", source: "Laporan Keuangan RSUP Industry", baseline2025: "146.589", target2026: "409.083", polaritas: "Maximize", detailFormula: "Jumlah CAPEX yang sudah direalisasikan", keterangan: "target yang dilampirkan adalah target setahun", scope: "RSUP Industry", trackingPeriod: "Bulanan" },
  { id: "gm3d", no: "3d", section: "B", perspektif: "Finansial", kpi: "Cost Meat Preparation", satuan: "Rp/kg WM /bulan", formula: "Rata-rata", bobot: "2%", definisi: "Total biaya yang dikeluarkan untuk mempersiapkan daging (meat preparation) sebelum digunakan dalam proses produksi", source: "Laporan Keuangan RSUP Industry (ACC / MPD)", baseline2025: "1.452", target2026: "1.500", polaritas: "Minimize", detailFormula: "Jumlah cost Meat Preparation", keterangan: "", scope: "MPD", trackingPeriod: "Bulanan" },
  { id: "gm3e", no: "3e", section: "B", perspektif: "Finansial", kpi: "Cost Utility", satuan: "Rp/kg Kelapa /bulan", formula: "Rata-rata", bobot: "2%", definisi: "Biaya operasional seperti biaya listrik, air, gas, energi lainnya (solar), serta biaya perawatan lainnya", source: "Laporan Keuangan RSUP Industry (ACC / Utility)", baseline2025: "430", target2026: "472", polaritas: "Minimize", detailFormula: "Jumlah cost Utility", keterangan: "", scope: "RSUP Industry", trackingPeriod: "Bulanan" },
  // C. Produksi — 30%
  { id: "gm4",  no: "4",  section: "C", perspektif: "Proses", kpi: "Coconut Process",            satuan: "Kg /bulan",        formula: "Jumlah",    bobot: "5%", definisi: "Jumlah kelapa utuh yang berhasil diterima selama periode tertentu",                                                     source: "Laporan PIC / RMD", baseline2025: "409.930.558", target2026: "460.000.000", polaritas: "Maximize", detailFormula: "Total kelapa yang berhasil diterima dalam setiap periode",        keterangan: "gunakan KG atau butir", scope: "RSUP Industry", trackingPeriod: "Bulanan" },
  { id: "gm5",  no: "5",  section: "C", perspektif: "Proses", kpi: "Qty Shipment Coconut",        satuan: "Ton / Bulan",      formula: "Jumlah",    bobot: "3%", definisi: "Jumlah hasil proses kelapa yang berhasil dikirim",                                                                       source: "Laporan PHD",       baseline2025: "193,07",      target2026: "172,03",      polaritas: "Maximize", detailFormula: "Total shipment coconut / target shipment",               keterangan: "",                      scope: "RSUP Industry", trackingPeriod: "Bulanan" },
  { id: "gm6a", no: "6a", section: "C", perspektif: "Proses", kpi: "Efficiency White Meat",       satuan: "% /bulan",         formula: "Rata-Rata", bobot: "3%", definisi: "Efisiensi hasil white meat yang diperoleh dari proses pengolahan kelapa dibandingkan dengan total input kelapa",        source: "Laporan MPD",       baseline2025: "0,31",        target2026: "0,31",        polaritas: "Maximize", detailFormula: "Total output white meat / Total olah kelapa utuh",        keterangan: "",                      scope: "MPD",          trackingPeriod: "Bulanan" },
  { id: "gm6b", no: "6b", section: "C", perspektif: "Proses", kpi: "Efficiency Coconut Water",    satuan: "% /bulan",         formula: "Rata-Rata", bobot: "3%", definisi: "Efisiensi perolehan coconut water dari proses pengolahan kelapa",                                                        source: "Laporan MPD",       baseline2025: "0,23",        target2026: "0,26",        polaritas: "Maximize", detailFormula: "Total output coconut water / Total olah kelapa utuh",    keterangan: "",                      scope: "MPD",          trackingPeriod: "Bulanan" },
  { id: "gm6c", no: "6c", section: "C", perspektif: "Proses", kpi: "Efficiency Santan",           satuan: "% /bulan",         formula: "Rata-Rata", bobot: "3%", definisi: "Tingkat efisiensi proses produksi santan dibandingkan dengan target atau standar hasil yang ditetapkan",              source: "Laporan WCC",       baseline2025: "79,28",       target2026: "79,28",       polaritas: "Maximize", detailFormula: "Total actual produksi santan / Target",                   keterangan: "",                      scope: "WCC",          trackingPeriod: "Bulanan" },
  { id: "gm7",  no: "7",  section: "C", perspektif: "Proses", kpi: "Pineapple Process",           satuan: "Butir /bulan",     formula: "Jumlah",    bobot: "5%", definisi: "Jumlah buah nanas (butir) yang berhasil diterima selama periode tertentu",                                              source: "Laporan PJD/RMR",   baseline2025: "12.952.614",  target2026: "17.270.906",  polaritas: "Maximize", detailFormula: "Total nenas yang berhasil diterima dalam setiap periode",    keterangan: "",                      scope: "RSUP Industry", trackingPeriod: "Bulanan" },
  { id: "gm8",  no: "8",  section: "C", perspektif: "Proses", kpi: "Qty Shipment Pineapple",      satuan: "Ton / Bulan",      formula: "Jumlah",    bobot: "3%", definisi: "Jumlah hasil proses nanas yang berhasil dikirim",                                                                       source: "Laporan PHD",       baseline2025: "3.633",       target2026: "4.330",       polaritas: "Maximize", detailFormula: "Total shipment pineapple / target shipment",              keterangan: "",                      scope: "RSUP Industry", trackingPeriod: "Bulanan" },
  { id: "gm9a", no: "9a", section: "C", perspektif: "Proses", kpi: "Efficiency Pineapple Meat PSP", satuan: "Case/Ton /bulan", formula: "Rata-Rata", bobot: "3%", definisi: "Tingkat efisiensi proses produksi dibandingkan dengan target atau standar hasil yang ditetapkan",                    source: "Laporan PSP",       baseline2025: "17,05",       target2026: "17,05",       polaritas: "Maximize", detailFormula: "Output Pineapple Meat (PSP) / Total olah nenas",           keterangan: "",                      scope: "PSP",          trackingPeriod: "Bulanan" },
  { id: "gm9b", no: "9b", section: "C", perspektif: "Proses", kpi: "Efficiency Pineapple Meat PJC", satuan: "kg/ton /bulan",  formula: "Rata-Rata", bobot: "3%", definisi: "Tingkat efisiensi proses produksi dibandingkan dengan target atau standar hasil yang ditetapkan",                    source: "Laporan PJC",       baseline2025: "36",          target2026: "36",          polaritas: "Maximize", detailFormula: "Output Pineapple Meat (PJC) / Total olah nenas",           keterangan: "",                      scope: "PJC",          trackingPeriod: "Bulanan" },
  // D. Be Employer of Choices — 5%
  { id: "gm10a", no: "10a", section: "D", perspektif: "Learn & Growth", kpi: "Employee Turn over",         satuan: "Jumlah",    formula: "Nilai Akhir", bobot: "1%",  definisi: "Jumlah karyawan keluar dalam periode tertentu (Khusus Non MP Employee)",                                                        source: "Laporan HRD", baseline2025: "418",    target2026: "355",    polaritas: "Minimize", detailFormula: "Jumlah turnover karyawan di RSUP Industri",                      keterangan: "Total karyawan keluar exclude MP",                                          scope: "RSUP Industry", trackingPeriod: "Bulanan" },
  { id: "gm10b", no: "10b", section: "D", perspektif: "Learn & Growth", kpi: "Employee Engagement Score",  satuan: "% /Tahun",  formula: "Nilai Akhir", bobot: "1%",  definisi: "Mengukur tingkat keterikatan emosional, komitmen, motivasi, dan kepuasan karyawan terhadap pekerjaan dan organisasi",           source: "Laporan HRD", baseline2025: "85%",    target2026: "85%",    polaritas: "Maximize", detailFormula: "Jumlah score enggament survey",                                   keterangan: "",                                                                          scope: "RSUP Industry", trackingPeriod: "Tahunan" },
  { id: "gm10c", no: "10c", section: "D", perspektif: "Learn & Growth", kpi: "MT For Industry",            satuan: "Batch",     formula: "Nilai Akhir", bobot: "1%",  definisi: "Jumlah Batch TMT yang berhasil dijalankan dalam satu tahun",                                                                     source: "Laporan HRD", baseline2025: "1",      target2026: "2",      polaritas: "Maximize", detailFormula: "Jumlah MT Industri",                                             keterangan: "",                                                                          scope: "RSUP Industry", trackingPeriod: "Tahunan" },
  { id: "gm10d", no: "10d", section: "D", perspektif: "Learn & Growth", kpi: "Hard & Soft Skill Training", satuan: "Jumlah",    formula: "Nilai Akhir", bobot: "2%",  definisi: "Jumlah training yang dilaksanakan dalam satu tahun (jabatan struktural - wakabag ke atas)",                                    source: "Laporan HRD", baseline2025: "1.744",  target2026: "1.692",  polaritas: "Maximize", detailFormula: "Jumlah Training Industri x jumlah pegawai yang dinilai",         keterangan: "1 orang wajib mengikuti 12 training setahun (level Wakabag ke atas)",      scope: "RSUP Industry", trackingPeriod: "Tahunan" },
  // E. Be Partner of Choices — 10%
  { id: "gm11a", no: "11a", section: "E", perspektif: "Customer", kpi: "Customer Complain",       satuan: "Kasus / tahun",        formula: "Jumlah", bobot: "5%", definisi: "Jumlah Kasus ketidakpuasan pelanggan terhadap produk, layanan, atau pengalaman yang diterima konsumen",                      source: "Laporan QA", baseline2025: "11", target2026: "8", polaritas: "Minimize", detailFormula: "Jumlah complaint dari pelanggan yang diterima perusahaan",                         keterangan: "based on valid customer complaint dan CPAR (PPIC & QA)",    scope: "RSUP Industry", trackingPeriod: "Bulanan" },
  { id: "gm11b", no: "11b", section: "E", perspektif: "Customer", kpi: "Customer Incidents >50jt", satuan: "Rp Juta /kasus / tahun", formula: "Jumlah", bobot: "5%", definisi: "Jumlah insiden pelanggan yang berdampak finansial besar (di atas Rp50 Juta) dalam periode tertentu",                  source: "Laporan QA", baseline2025: "1",  target2026: "0", polaritas: "Minimize", detailFormula: "Jumlah Customer Incident dengan nilai kerugian > Rp50.000.000",              keterangan: "customer incident based on customer claim",                 scope: "RSUP Industry", trackingPeriod: "Bulanan" },
  // F. Regulatory Compliance — 5%
  { id: "gm12a", no: "12a", section: "F", perspektif: "Proses", kpi: "SIA/SILO Compliance", satuan: "% /bulan", formula: "Rata-Rata", bobot: "3%", definisi: "Tingkat kepatuhan kepemilikan dan keabsahan SIA dan SILO yang wajib dimiliki perusahaan selama satu tahun", source: "Laporan SAF", baseline2025: "68%", target2026: "80%", polaritas: "Maximize", detailFormula: "Jumlah SIA/SILO yang valid dan aktif / Total SIA/SILO yang diwajibkan", keterangan: "Total SIA: aktual 2025: 369, target 2025: 474, Target 2026: 482. Total SILO: Target 2026: 11", scope: "RSUP Industry", trackingPeriod: "Bulanan" },
  { id: "gm12b", no: "12b", section: "F", perspektif: "Proses", kpi: "SIO Compliance",       satuan: "% /bulan", formula: "Rata-Rata", bobot: "3%", definisi: "Tingkat kepatuhan kepemilikan dan keabsahan SIO, yang wajib dimiliki perusahaan selama satu tahun",              source: "Laporan SAF", baseline2025: "29%", target2026: "50%", polaritas: "Maximize", detailFormula: "Jumlah SIO yang valid dan aktif / Total SIO yang diwajibkan",          keterangan: "Total SIO: aktual 2025: 416, target 2025: 585, Target 2026: 585",           scope: "RSUP Industry", trackingPeriod: "Bulanan" },
];

// ─── Constants ────────────────────────────────────────────────────────────────

function HrKpiColorBadge({ value }: { value?: string }) {
  const meta = resolveKpiColorBandMeta(value);
  if (!meta) return <span className="text-[11px] text-gray-700 font-medium">{value || "—"}</span>;
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold border"
      style={{ background: meta.bg, borderColor: meta.border, color: meta.color }}
    >
      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: meta.dot }} />
      {meta.label}
    </span>
  );
}


const CORP_SECTION_META_BIZ: Record<string, { label: string; bobot: string; bg: string }> = {
  A: { label: "Kinerja K3L Terintegrasi (SMK3/HSE)", bobot: "15%", bg: "#1B5E20" },
  B: { label: "Finansial",                            bobot: "40%", bg: "#0D47A1" },
  C: { label: "Produksi",                             bobot: "30%", bg: "#4A148C" },
  D: { label: "Be Employer of Choices",               bobot: "9%",  bg: "#BF360C" },
  E: { label: "Be Partner of Choices",                bobot: "6%",  bg: "#006064" },
  F: { label: "Regulatory Compliance",                bobot: "0%",  bg: "#37474F" },
};

const CORP_SECTION_META_GM: Record<string, { label: string; bobot: string; bg: string }> = {
  A: { label: "Kinerja K3L Terintegrasi (SMK3/HSE)", bobot: "15%", bg: "#1B5E20" },
  B: { label: "Finansial & Cost",                    bobot: "35%", bg: "#0D47A1" },
  C: { label: "Produksi",                            bobot: "30%", bg: "#4A148C" },
  D: { label: "Be Employer of Choices",              bobot: "5%",  bg: "#BF360C" },
  E: { label: "Be Partner of Choices",               bobot: "10%", bg: "#006064" },
  F: { label: "Regulatory Compliance",               bobot: "5%",  bg: "#37474F" },
};

const CASCADING_CELL_BG_BIZ: Record<string, string> = { FC: "#e0e7ff", PC: "#fef3c7", CC: "#ccfbf1" };
const CASCADING_CELL_BORDER_BIZ: Record<string, string> = { FC: "#a5b4fc", PC: "#fcd34d", CC: "#5eead4" };
const CASCADING_CELL_COLOR_BIZ: Record<string, string> = { FC: "#312e81", PC: "#78350f", CC: "#134e4a" };


const PERSP_COLOR: Record<string, string> = {
  Finansial: "text-blue-700",
  Proses: "text-purple-700",
  "Environment, Health & Safety": "text-green-700",
  Customer: "text-orange-700",
  "Learning & Growth": "text-pink-700",
};


// ─── Bobot validation ────────────────────────────────────────────────────────


// ─── Modals ───────────────────────────────────────────────────────────────────


function SuccessModal({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full mx-4 text-center">
        <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-7 h-7 text-green-600" />
        </div>
        <h3 className="font-bold text-gray-900 text-lg mb-2">Done</h3>
        <p className="text-gray-500 text-sm mb-6">{message}</p>
        <button onClick={onClose} className="px-8 py-2 rounded-full bg-[#1A284F] text-white text-sm font-semibold hover:bg-[#131d3b] transition-colors">Close</button>
      </div>
    </div>
  );
}

function RevisionModal({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: (note: string) => void }) {
  const [note, setNote] = useState("");
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 max-h-[90vh] overflow-y-auto border-t border-slate-200 bg-white p-4 shadow-2xl sm:px-8">
      <div className="w-full">
        <h3 className="font-bold text-gray-900 text-lg mb-1">Request Revision</h3>
        <p className="text-gray-500 text-sm mb-4">Describe what needs to be revised for this KPI setting.</p>
        <RevisionNoteEditor
          value={note}
          onChange={setNote}
          rows={4}
          placeholder="Enter revision notes..."
        />
        <div className="mt-4 flex gap-3 justify-end">
          <button onClick={onCancel} className="px-5 py-2 rounded-lg border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
          <button
            onClick={() => { if (hasRevisionText(note)) onConfirm(note); }}
            disabled={!hasRevisionText(note)}
            className="px-5 py-2 rounded-lg bg-orange-500 text-white text-sm font-semibold hover:bg-orange-600 disabled:opacity-40 transition-colors"
          >
            Send Revision
          </button>
        </div>
      </div>
    </div>
  );
}


// ─── Helper components ────────────────────────────────────────────────────────


// ─── Color badge for Setting table ───────────────────────────────────────────


// ─── KPI Table ────────────────────────────────────────────────────────────────


type ApprovalStatus = "pending_checker" | "pending_ap1" | "pending_ap2" | "pending_validator" | "approved" | "revision";

// (KPISection preserved for reference — BusinessKPITable + HRSettingKPIPage handle the business tab)


// ─── Business KPI helpers ─────────────────────────────────────────────────────


function BusinessKPITable({ items, year }: { items: KPISetting[]; year: number }) {
  const sections = Array.from(new Set(items.map((k) => k.section))).sort();
  const W_NO = 48;
  const W_PERSP = 120;
  const W_KPI = 260;
  const MAIN_COLS = [
    { label: "No",              w: W_NO    },
    { label: "Perspektif",      w: W_PERSP },
    { label: "KPI",             w: W_KPI   },
    { label: "Satuan",          w: 120 },
    { label: "Formula Setahun", w: 110 },
    { label: "Scope",           w: 180 },
    { label: "Bobot",           w: 60  },
    { label: "Definisi",        w: 240 },
    { label: "Source",          w: 180 },
    { label: "Polaritas",       w: 80  },
    { label: "Detail Formula",  w: 240 },
    { label: "Keterangan",      w: 180 },
    { label: "Baseline 2025",   w: 100 },
    { label: "Target 2026",     w: 100 },
    { label: "Periode Tracking", w: 90  },
  ];
  const CASC_TYPE_COLS = [
    { label: "FC", type: "FC", w: 150, bg: CASCADING_CELL_BG_BIZ.FC, border: CASCADING_CELL_BORDER_BIZ.FC, color: CASCADING_CELL_COLOR_BIZ.FC },
    { label: "PC", type: "PC", w: 170, bg: CASCADING_CELL_BG_BIZ.PC, border: CASCADING_CELL_BORDER_BIZ.PC, color: CASCADING_CELL_COLOR_BIZ.PC },
    { label: "CC", type: "CC", w: 130, bg: CASCADING_CELL_BG_BIZ.CC, border: CASCADING_CELL_BORDER_BIZ.CC, color: CASCADING_CELL_COLOR_BIZ.CC },
  ];
  const CASC_ROLE_FIELDS: { key: keyof KPISetting; label: string }[] = [
    { key: "coo",             label: "COO"           },
    { key: "gmVgmIndustry",   label: "GM Industry"   },
    { key: "gmVgmPerkebunan", label: "GM Perkebunan" },
    { key: "gmAsd",           label: "GM ASD"        },
    { key: "gmRstm",          label: "GM RSTM"       },
    { key: "gmGhs",           label: "GM GHS"        },
  ];
  const totalWidth = MAIN_COLS.reduce((s, c) => s + c.w, 0) + CASC_TYPE_COLS.reduce((s, c) => s + c.w, 0);
  const totalCols = MAIN_COLS.length + CASC_TYPE_COLS.length;
  const stickyHdrStyle = (colIdx: number, w: number): React.CSSProperties => {
    if (colIdx === 0) return { position: "sticky", left: 0, zIndex: 25, background: "#1A284F", minWidth: w, maxWidth: w };
    if (colIdx === 1) return { position: "sticky", left: W_NO, zIndex: 25, background: "#1A284F", minWidth: w, maxWidth: w };
    if (colIdx === 2) return { position: "sticky", left: W_NO + W_PERSP, zIndex: 25, background: "#1A284F", minWidth: w, maxWidth: w, boxShadow: "2px 0 5px -2px rgba(15,23,42,0.28)" };
    return { minWidth: w };
  };

  return (
    <DualScrollTableContainer className="rounded-xl border border-gray-200 shadow-sm bg-white">
        <table className="border-collapse text-xs" style={{ minWidth: totalWidth + "px" }}>
          <thead>
            <tr className="bg-[#1A284F] text-white">
              {MAIN_COLS.map(({ label, w }, ci) => (
                <th key={label} rowSpan={2} className="border border-[#1A284F]/30 py-2.5 px-2 text-center font-semibold text-[11px] align-middle" style={stickyHdrStyle(ci, w)}>{label}</th>
              ))}
              <th colSpan={3} className="border border-[#1A284F]/30 py-2 px-2 text-center font-semibold text-[11px]">CASCADING</th>
            </tr>
            <tr className="bg-[#243860] text-white">
              {CASC_TYPE_COLS.map(({ label, w }) => (
                <th key={label} className="border border-[#1A284F]/30 py-2 px-1.5 text-center font-semibold text-[10px]" style={{ minWidth: w }}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sections.map((sec) => {
              const meta = CORP_SECTION_META_BIZ[sec] ?? { label: sec, bobot: "—", bg: "#455A64" };
              const secRows = items.filter((k) => k.section === sec);
              const first = secRows[0];
              const secLabel = first?.sectionLabel || meta.label;
              const secBobot = first?.sectionBobot || meta.bobot;
              return (
                <React.Fragment key={sec}>
                  <tr>
                    <td colSpan={totalCols} className="p-0 text-white text-[11px] font-bold uppercase tracking-wider border"
                      style={{ background: meta.bg, borderColor: meta.bg }}>
                      <div
                        className="py-2.5 px-4 inline-flex items-center whitespace-nowrap"
                        style={{ position: "sticky", left: 0, zIndex: 15, background: meta.bg }}
                      >
                        <span>{sec}. {secLabel}</span>
                        <span className="ml-3 opacity-85 font-normal normal-case tracking-normal text-[11px]">— Bobot {secBobot}</span>
                      </div>
                    </td>
                  </tr>
                  {secRows.map((item, idx) => {
                    const rowBg = idx % 2 === 0 ? "bg-white" : "bg-slate-50";
                    const stickyBg = idx % 2 === 0 ? "#ffffff" : "#f8fafc";
                    return (
                      <tr key={item.id} className={`border-t border-gray-100 ${rowBg} hover:bg-blue-50/20 transition-colors`}>
                        <td className="border border-gray-200 py-2 px-1.5 text-center"
                          style={{ position: "sticky", left: 0, zIndex: 12, background: stickyBg, minWidth: W_NO, maxWidth: W_NO }}>
                          <span className="font-bold text-gray-500 text-[11px]">{item.no}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-2"
                          style={{ position: "sticky", left: W_NO, zIndex: 12, background: stickyBg, minWidth: W_PERSP, maxWidth: W_PERSP }}>
                          <span className={`text-[11px] font-semibold ${PERSP_COLOR[item.perspektif] ?? "text-gray-700"}`}>{item.perspektif}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-2"
                          style={{ position: "sticky", left: W_NO + W_PERSP, zIndex: 12, background: stickyBg, minWidth: W_KPI, maxWidth: W_KPI, boxShadow: "2px 0 5px -2px rgba(15,23,42,0.12)" }}>
                          <p className="text-[11px] font-medium text-gray-800 leading-relaxed">{item.kpi}</p>
                          {Boolean(item.hasKpiSub && item.kpiSubs && item.kpiSubs.length > 0) && (
                            <div className="mt-1.5 flex flex-col items-start gap-1">
                              {item.kpiSubs!.map((sub, sIdx) => (
                                <span
                                  key={sub.id || sIdx}
                                  className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-semibold ${TRACKING_SUB_KPI_TAG_CLASSES[sIdx % TRACKING_SUB_KPI_TAG_CLASSES.length]}`}
                                >
                                  {formatSubKpiNumberedTag(sub, sIdx)}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5">
                          <span className="text-[11px] text-gray-600">{item.satuan || "—"}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5 text-center">
                          <span className="text-[11px] text-gray-600">{item.formula || "—"}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5">
                          <span className="text-[11px] text-gray-500 italic">{item.scope || "—"}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5 text-center">
                          <span className="px-2 py-0.5 bg-[#1A284F] text-white rounded-full text-[10px] font-bold">{item.bobot}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5">
                          <span className="text-[11px] text-gray-600 leading-relaxed">{item.definisi || "—"}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5">
                          <span className="text-[11px] text-gray-500">{item.source || "—"}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5 text-center">
                          <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${item.polaritas === "Maximize" ? "bg-blue-50 text-blue-700" : "bg-orange-50 text-orange-700"}`}>{item.polaritas}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5">
                          <span className="text-[11px] text-gray-600 leading-relaxed">{item.detailFormula || "—"}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5">
                          <span className="text-[11px] text-gray-600 whitespace-pre-line leading-relaxed">{item.keterangan || "—"}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5 text-center">
                          {(item.colorIndicator || item.indicatorMode === "color" || isKnownKpiColorBandValue(item.baseline2025))
                            ? <HrKpiColorBadge value={item.baseline2025} />
                            : <span className="text-[11px] text-gray-700 font-medium">{item.baseline2025 || "—"}</span>}
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5 text-center">
                          <KpiMonthlyTargetDrawer item={item} year={year}>
                            <span className="text-[11px] font-bold"><KpiTargetText value={item.target2026} /></span>
                          </KpiMonthlyTargetDrawer>
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5 text-center">
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-[11px] text-gray-500">{item.trackingPeriod || "—"}</span>
                            {(() => {
                              const badgeText = formatBlockedMonthsBadgeText(item);
                              return badgeText ? (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[9px] font-semibold leading-tight" title={badgeText}>
                                  {badgeText}
                                </span>
                              ) : null;
                            })()}
                          </div>
                        </td>
                        {CASC_TYPE_COLS.map(({ type, w, bg, border, color }) => {
                          const hasCmap = Boolean(item.cascadingMap && Object.values(item.cascadingMap).some(Boolean));
                          const roleLabels = hasCmap
                            ? Object.entries(item.cascadingMap!)
                                .filter(([, v]) => v === type)
                                .map(([k]) => k)
                                .sort((a, b) => a.localeCompare(b, "id", { sensitivity: "base", numeric: true }))
                            : CASC_ROLE_FIELDS.filter(r => (item[r.key] as string) === type).map(r => r.label);
                          return (
                            <td key={type} className="border border-gray-200 py-2 px-2 text-center align-top" style={{ minWidth: w, background: roleLabels.length ? bg : undefined }}>
                              {roleLabels.length === 0 ? (
                                <span className="text-gray-300 text-[10px]">—</span>
                              ) : (
                                <div className="flex flex-col gap-1 items-start">
                                  {roleLabels.map(lbl => (
                                    <span key={lbl} className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
                                      style={{ background: `${bg}cc`, border: `1px solid ${border}`, color }}>
                                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: color }} />
                                      {lbl}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
    </DualScrollTableContainer>
  );
}

function GMKPITable({ items, year }: { items: KPISetting[]; year: number }) {
  const sections = Array.from(new Set(items.map((k) => k.section))).sort();
  const W_NO = 48;
  const W_PERSP = 120;
  const W_KPI = 260;
  const COLS = [
    { label: "No",              w: W_NO    },
    { label: "Perspektif",      w: W_PERSP },
    { label: "KPI",             w: W_KPI   },
    { label: "Satuan",          w: 120 },
    { label: "Formula Setahun", w: 110 },
    { label: "Bobot",           w: 60  },
    { label: "Definisi",        w: 240 },
    { label: "Source",          w: 180 },
    { label: "Polaritas",       w: 80  },
    { label: "Detail Formula",  w: 240 },
    { label: "Keterangan",      w: 220 },
    { label: "Baseline 2025",   w: 100 },
    { label: "Target 2026",     w: 100 },
    { label: "Periode Tracking", w: 90  },
  ];
  const totalWidth = COLS.reduce((s, c) => s + c.w, 0);
  const stickyHdrStyle = (colIdx: number, w: number): React.CSSProperties => {
    if (colIdx === 0) return { position: "sticky", left: 0, zIndex: 25, background: "#1A284F", minWidth: w, maxWidth: w };
    if (colIdx === 1) return { position: "sticky", left: W_NO, zIndex: 25, background: "#1A284F", minWidth: w, maxWidth: w };
    if (colIdx === 2) return { position: "sticky", left: W_NO + W_PERSP, zIndex: 25, background: "#1A284F", minWidth: w, maxWidth: w, boxShadow: "2px 0 5px -2px rgba(15,23,42,0.28)" };
    return { minWidth: w };
  };

  return (
    <DualScrollTableContainer className="rounded-xl border border-gray-200 shadow-sm bg-white">
        <table className="border-collapse text-xs" style={{ minWidth: totalWidth + "px" }}>
          <thead>
            <tr className="bg-[#1A284F] text-white">
              {COLS.map(({ label, w }, ci) => (
                <th key={label} className="border border-[#1A284F]/30 py-2.5 px-2 text-center font-semibold text-[11px]" style={stickyHdrStyle(ci, w)}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sections.map((sec) => {
              const meta = CORP_SECTION_META_GM[sec] ?? { label: sec, bobot: "—", bg: "#455A64" };
              const secRows = items.filter((k) => k.section === sec);
              const first = secRows[0];
              const secLabel = first?.sectionLabel || meta.label;
              const secBobot = first?.sectionBobot || meta.bobot;
              return (
                <React.Fragment key={sec}>
                  <tr>
                    <td colSpan={COLS.length} className="p-0 text-white text-[11px] font-bold uppercase tracking-wider border"
                      style={{ background: meta.bg, borderColor: meta.bg }}>
                      <div
                        className="py-2.5 px-4 inline-flex items-center whitespace-nowrap"
                        style={{ position: "sticky", left: 0, zIndex: 15, background: meta.bg }}
                      >
                        <span>{sec}. {secLabel}</span>
                        <span className="ml-3 opacity-85 font-normal normal-case tracking-normal text-[11px]">— Bobot {secBobot}</span>
                      </div>
                    </td>
                  </tr>
                  {secRows.map((item, idx) => {
                    const rowBg = idx % 2 === 0 ? "bg-white" : "bg-slate-50";
                    const stickyBg = idx % 2 === 0 ? "#ffffff" : "#f8fafc";
                    return (
                      <tr key={item.id} className={`border-t border-gray-100 ${rowBg} hover:bg-blue-50/20 transition-colors`}>
                        <td className="border border-gray-200 py-2 px-1.5 text-center"
                          style={{ position: "sticky", left: 0, zIndex: 12, background: stickyBg, minWidth: W_NO, maxWidth: W_NO }}>
                          <span className="font-bold text-gray-500 text-[11px]">{item.no}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-2"
                          style={{ position: "sticky", left: W_NO, zIndex: 12, background: stickyBg, minWidth: W_PERSP, maxWidth: W_PERSP }}>
                          <span className={`text-[11px] font-semibold ${PERSP_COLOR[item.perspektif] ?? "text-gray-700"}`}>{item.perspektif}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-2"
                          style={{ position: "sticky", left: W_NO + W_PERSP, zIndex: 12, background: stickyBg, minWidth: W_KPI, maxWidth: W_KPI, boxShadow: "2px 0 5px -2px rgba(15,23,42,0.12)" }}>
                          <p className="text-[11px] font-medium text-gray-800 leading-relaxed">{item.kpi}</p>
                          {Boolean(item.hasKpiSub && item.kpiSubs && item.kpiSubs.length > 0) && (
                            <div className="mt-1.5 flex flex-col items-start gap-1">
                              {item.kpiSubs!.map((sub, sIdx) => (
                                <span
                                  key={sub.id || sIdx}
                                  className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-semibold ${TRACKING_SUB_KPI_TAG_CLASSES[sIdx % TRACKING_SUB_KPI_TAG_CLASSES.length]}`}
                                >
                                  {formatSubKpiNumberedTag(sub, sIdx)}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5">
                          <span className="text-[11px] text-gray-600">{item.satuan || "—"}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5 text-center">
                          <span className="text-[11px] text-gray-600">{item.formula || "—"}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5 text-center">
                          <span className="px-2 py-0.5 bg-[#1A284F] text-white rounded-full text-[10px] font-bold">{item.bobot}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5">
                          <span className="text-[11px] text-gray-600 leading-relaxed">{item.definisi || "—"}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5">
                          <span className="text-[11px] text-gray-500">{item.source || "—"}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5 text-center">
                          <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${item.polaritas === "Maximize" ? "bg-blue-50 text-blue-700" : "bg-orange-50 text-orange-700"}`}>{item.polaritas}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5">
                          <span className="text-[11px] text-gray-600 leading-relaxed">{item.detailFormula || "—"}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5">
                          <span className="text-[11px] text-gray-500 whitespace-pre-line leading-relaxed">{item.keterangan || "—"}</span>
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5 text-center">
                          {(item.colorIndicator || item.indicatorMode === "color" || isKnownKpiColorBandValue(item.baseline2025))
                            ? <HrKpiColorBadge value={item.baseline2025} />
                            : <span className="text-[11px] text-gray-700 font-medium">{item.baseline2025 || "—"}</span>}
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5 text-center">
                          <KpiMonthlyTargetDrawer item={item} year={year}>
                            <span className="text-[11px] font-bold"><KpiTargetText value={item.target2026} /></span>
                          </KpiMonthlyTargetDrawer>
                        </td>
                        <td className="border border-gray-200 py-2 px-1.5 text-center">
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-[11px] text-gray-500">{item.trackingPeriod || "—"}</span>
                            {(() => {
                              const badgeText = formatBlockedMonthsBadgeText(item);
                              return badgeText ? (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[9px] font-semibold leading-tight" title={badgeText}>
                                  {badgeText}
                                </span>
                              ) : null;
                            })()}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
    </DualScrollTableContainer>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const COMPANY_UNITS_BIZ: string[] = new Proxy([] as string[], {
  get(_target, prop, receiver) {
    const list = getMasterCompanyLocations().map((l) => l.company);
    const value = Reflect.get(list, prop, receiver);
    return typeof value === "function" ? value.bind(list) : value;
  },
});

const CURRENT_YEAR = 2026;
const YEAR_OPTIONS = [2026];

export function HRSettingKPIPage() {
  const { activeUser } = useAuthStore();
  const [approvalPhase, setApprovalPhase] = useState<KpiBusinessPhase>(() => {
    if (typeof window === "undefined") return "setting";
    return new URLSearchParams(window.location.search).get("phase") === "tracking"
      ? "measurement"
      : "setting";
  });
  const [masterTick, setMasterTick] = useState(0);
  const [showYearFilter, setShowYearFilter] = useState(false);
  const statusStateKey =
    approvalPhase === "setting"
      ? "pa_kpi_business_status_v1"
      : "pa_kpi_business_tracking_status_v1";
  const bizStatusMapLive = loadPersistedState<Record<string, KpiBusinessStatusRecord>>(statusStateKey, {});
  const isDirector = isDirectorRoleOrGrouping(activeUser);
  const isValidator = canUserValidateHrIcf(activeUser) || canViewerValidateKpiBusiness(activeUser, approvalPhase);
  const isGlobalBizViewer = isAdminOrHrIcfRole(activeUser.role) || isValidator;
  const isKpiBizChecker = canUserAccessKpiBusinessChecker(activeUser);
  const isPureChecker = isKpiBizChecker && !isDirector && !isGlobalBizViewer;
  const canCheckerSeeGroupTab = isGlobalBizViewer || isDirector;
  const canCheckerSeeUnitTab =
    isGlobalBizViewer ||
    isDirector ||
    COMPANY_UNITS_BIZ.some(
      (u) =>
        canKpiBusinessCheckerHandleScope(activeUser, "unit", u) ||
        canViewerCheckKpiUnit(activeUser, u, approvalPhase) ||
        canViewerApproveKpiUnitStage(activeUser, u, "ap1", bizStatusMapLive[`unit-${u}`], approvalPhase) ||
        canViewerApproveKpiUnitStage(activeUser, u, "ap2", bizStatusMapLive[`unit-${u}`], approvalPhase),
    );
  const allowedGroups = React.useMemo<string[]>(() => {
    if (isDirector && !isGlobalBizViewer) {
      const checkedGroups = getAllowedKpiBusinessGroupsForUser(activeUser);
      return checkedGroups.length > 0 ? checkedGroups : [getGroupNameForUnit(activeUser.company)];
    }
    const dynGroups = getMasterCompanyGroups().map((g) => g.name);
    return dynGroups.length > 0 ? dynGroups : ["RSUP Group", "Sambu Group"];
  }, [isDirector, isGlobalBizViewer, activeUser, masterTick]);
  const allowedUnits = React.useMemo(
    () =>
      isGlobalBizViewer
        ? [...COMPANY_UNITS_BIZ]
        : isDirector
        ? Array.from(
            new Set([
              ...getGroupCompaniesForUnit(activeUser.company, activeUser.managedUnits),
              ...getAllowedKpiBusinessGroupsForUser(activeUser).flatMap((grp) =>
                getMasterUnitsByGroupUidOrName(grp),
              ),
            ]),
          )
        : isPureChecker
        ? COMPANY_UNITS_BIZ.filter(
            (u) =>
              canKpiBusinessCheckerHandleScope(activeUser, "unit", u) ||
              canViewerCheckKpiUnit(activeUser, u, approvalPhase),
          )
        : (() => {
            const delegatedOrApproverUnits = COMPANY_UNITS_BIZ.filter(
              (u) =>
                canViewerCheckKpiUnit(activeUser, u, approvalPhase) ||
                canViewerApproveKpiUnitStage(activeUser, u, "ap1", bizStatusMapLive[`unit-${u}`], approvalPhase) ||
                canViewerApproveKpiUnitStage(activeUser, u, "ap2", bizStatusMapLive[`unit-${u}`], approvalPhase),
            );
            return delegatedOrApproverUnits.length > 0 ? delegatedOrApproverUnits : [...COMPANY_UNITS_BIZ];
          })(),
    [isGlobalBizViewer, isDirector, isPureChecker, activeUser, approvalPhase, masterTick, bizStatusMapLive],
  );
  const [items] = useState<KPISetting[]>(CORPORATE_KPI);
  const [selectedGroup, setSelectedGroup] = useState<string>(
    () => allowedGroups[0] ?? getGroupNameForUnit(activeUser.company),
  );
  const [companyUnit, setCompanyUnit] = useState(() => allowedUnits[0] ?? "PT RSUP (Industry)");
  const [previewAttachment, setPreviewAttachment] = useState<{ name: string; url: string; mimeType?: string; size?: number } | null>(null);
  const activeCycleYearNum = Number(loadCycleManagementState().activeCycleYear) || CURRENT_YEAR;
  const yearOptions = React.useMemo(
    () => getAvailableAppraisalYears().map((y) => Number(y)).filter(Number.isFinite),
    [activeCycleYearNum, masterTick],
  );
  const [selectedYear, setSelectedYear] = useState(activeCycleYearNum);
  const defaultTab: "group" | "gm" = !canCheckerSeeGroupTab && canCheckerSeeUnitTab ? "gm" : isDirector && !isKpiBizChecker ? "gm" : "group";
  const [routeKpiTab, setKpiTab] = useRouteTab<"group" | "gm">(
    ["group", "gm"],
    defaultTab,
  );
  const kpiTab: "group" | "gm" =
    !canCheckerSeeGroupTab
      ? "gm"
      : routeKpiTab === "gm" && !canCheckerSeeUnitTab && canCheckerSeeGroupTab
      ? "group"
      : routeKpiTab;
  const activeChecklistScope = kpiTab === "group" ? selectedGroup : companyUnit;
  const [checklist, setChecklist] = useState<KpiHierarchyValidationChecklist>(() =>
    loadKpiValidationChecklist(String(CURRENT_YEAR), selectedGroup),
  );
  const [unitKpiByCompany, setUnitKpiByCompany] = useState<Record<string, KPISetting[]>>(() =>
    loadPersistedState<Record<string, KPISetting[]>>("pa_kpi_unit_by_company_2026", {
      "PT RSUP (Industry)": GM_KPI,
      "PT RSUP (Perkebunan)": CORPORATE_KPI.filter((k) => Boolean(k.gmVgmPerkebunan)).map((k, idx) => ({
        ...k,
        id: `pkb-${k.id}`,
        no: String(idx + 1),
        scope: "RSUP Perkebunan",
      })),
      "PT RSTM": CORPORATE_KPI.filter((k) => Boolean(k.gmRstm)).map((k, idx) => ({
        ...k,
        id: `rstm-${k.id}`,
        no: String(idx + 1),
        scope: "PT RSTM",
      })),
      "PT GHS": CORPORATE_KPI.filter((k) => Boolean(k.gmGhs)).map((k, idx) => ({
        ...k,
        id: `ghs-${k.id}`,
        no: String(idx + 1),
        scope: "PT GHS",
      })),
      "PT RSUP ASD": CORPORATE_KPI.filter((k) => Boolean(k.gmAsd)).map((k, idx) => ({
        ...k,
        id: `asd-${k.id}`,
        no: String(idx + 1),
        scope: "PT RSUP ASD",
      })),
    }),
  );
  const [, setBizRefreshTick] = useState(0);
  const [validationMap, setValidationMap] = useState<Record<string, ApprovalStatus>>({});

  useEffect(() => {
    // Pastikan data KPI Business & Lampiran selalu terbaru dari Supabase sejak halaman dibuka
    const groupNames = getMasterCompanyGroups().map((g) => g.name);
    const targetGroups = groupNames.length > 0 ? groupNames : ["RSUP Group", "Sambu Group"];
    void Promise.all([
      refreshKvKeysFromBackend([
        "pa_kpi_business_status_v1",
        "pa_kpi_business_tracking_status_v1",
        "pa_kpi_business_by_scope_v1",
        "kpi_business_tracking_months_v1",
        "kpi_business_tracking_cells_v2",
        "pa_kpi_attachments_v1",
      ]),
      ...targetGroups.map((g) => fetchBusinessKpiLive(`corporate-${g}`)),
    ]).finally(() => {
      setBizRefreshTick((t) => t + 1);
    });
  }, [activeUser.employeeId]);

  useEffect(() => {
    if (!canCheckerSeeGroupTab && routeKpiTab !== "gm") {
      setKpiTab("gm");
    }
  }, [canCheckerSeeGroupTab, routeKpiTab, setKpiTab]);

  useEffect(() => {
    if (allowedUnits.length > 0 && !allowedUnits.some((u) => isSameCompanyUnit(u, companyUnit))) {
      setCompanyUnit(allowedUnits[0]);
    }
  }, [allowedUnits, companyUnit]);

  useEffect(() => {
    if (kpiTab === "gm" && companyUnit) {
      void fetchBusinessKpiLive(`unit-${companyUnit}`).finally(() => {
        setBizRefreshTick((t) => t + 1);
      });
    }
  }, [kpiTab, companyUnit]);

  useEffect(() => {
    setChecklist(loadKpiValidationChecklist(String(selectedYear), activeChecklistScope));
  }, [selectedYear, activeChecklistScope]);

  useEffect(() => {
    const onSync = () => {
      setChecklist(loadKpiValidationChecklist(String(selectedYear), activeChecklistScope));
      setBizRefreshTick((t) => t + 1);
      setMasterTick((t) => t + 1);
    };
    window.addEventListener("pa-module-activation-updated", onSync);
    window.addEventListener(MASTER_COMPANY_UPDATED_EVENT, onSync);
    window.addEventListener("pa-db-hydrated", onSync);
    window.addEventListener("pa-auth-updated", onSync);
    window.addEventListener("appraisal-updated", onSync);
    window.addEventListener("storage", onSync);
    return () => {
      window.removeEventListener("pa-module-activation-updated", onSync);
      window.removeEventListener(MASTER_COMPANY_UPDATED_EVENT, onSync);
      window.removeEventListener("pa-db-hydrated", onSync);
      window.removeEventListener("pa-auth-updated", onSync);
      window.removeEventListener("appraisal-updated", onSync);
      window.removeEventListener("storage", onSync);
    };
  }, [selectedYear, activeChecklistScope]);

  // Pilih otomatis Group yang sudah memiliki pengajuan bila Group awal belum ada pengajuan
  const autoSelectedGroupRef = React.useRef(false);
  useEffect(() => {
    if (kpiTab !== "group") {
      autoSelectedGroupRef.current = false;
      return;
    }
    if (autoSelectedGroupRef.current) return;
    autoSelectedGroupRef.current = true;
    const bizStatus = loadPersistedState<Record<string, { submitted?: boolean }>>(
      approvalPhase === "setting" ? "pa_kpi_business_status_v1" : "pa_kpi_business_tracking_status_v1",
      {},
    );
    if (bizStatus[`corporate-${selectedGroup}`]?.submitted) return;
    const firstSubGrp = allowedGroups.find((g) => Boolean(bizStatus[`corporate-${g}`]?.submitted));
    if (firstSubGrp && firstSubGrp !== selectedGroup) {
      setSelectedGroup(firstSubGrp);
    }
  }, [kpiTab, allowedGroups, selectedGroup, approvalPhase]);

  // Jika di tab KPI (Unit) unit terpilih belum memiliki pengajuan tetapi unit lain sudah submit, arahkan otomatis ke unit tsb
  const autoSelectedUnitRef = React.useRef(false);
  useEffect(() => {
    if (routeKpiTab !== "gm") {
      autoSelectedUnitRef.current = false;
      return;
    }
    if (autoSelectedUnitRef.current) return;
    autoSelectedUnitRef.current = true;
    const bizStatus = loadPersistedState<Record<string, { submitted?: boolean }>>(
      approvalPhase === "setting" ? "pa_kpi_business_status_v1" : "pa_kpi_business_tracking_status_v1",
      {},
    );
    if (bizStatus[`unit-${companyUnit}`]?.submitted) return;
    const firstSubmittedUnit = allowedUnits.find((u) => Boolean(bizStatus[`unit-${u}`]?.submitted));
    if (firstSubmittedUnit && firstSubmittedUnit !== companyUnit) {
      setCompanyUnit(firstSubmittedUnit);
    }
  }, [routeKpiTab, allowedUnits, approvalPhase]);

  const handleCompanyUnitChange = (unit: string) => {
    setCompanyUnit(unit);
    if (kpiTab !== "gm") setKpiTab("gm");
  };
  const currentKey = `${kpiTab}::${kpiTab === "group" ? selectedGroup : companyUnit}`;
  const scopeKey = kpiTab === "group" ? `corporate-${selectedGroup}` : `unit-${companyUnit}`;
  const bizItemsMapLive = loadPersistedState<Record<string, KPISetting[]>>("pa_kpi_business_by_scope_v1", {});
  const currentScopeStatus = bizStatusMapLive[scopeKey];
  const submittedItems = bizItemsMapLive[scopeKey] ?? [];
  const trackingScopeKey = kpiTab === "group" ? `group:${selectedGroup}` : `unit:${companyUnit}`;
  const trackingSnapshot = loadBusinessKpiTrackingSnapshot<MonthEntry>(trackingScopeKey);
  const allAttachmentsMap = loadPersistedState<Record<string, Array<{ id: string; name: string; size: number; mimeType?: string; url: string; uploadedAt?: string }>>>("pa_kpi_attachments_v1", {});
  const scopeAttachments = allAttachmentsMap[scopeKey] ?? [];
  const hasSubmittedData = Boolean(
    currentScopeStatus?.submitted &&
      (approvalPhase === "setting"
        ? submittedItems.length > 0
        : trackingSnapshot.months.length > 0 && submittedItems.length > 0),
  );
  const totalSubmittedBobot = submittedItems.reduce((sum, item) => sum + (parseFloat(String(item.bobot ?? "").replace("%", "")) || 0), 0);
  const formattedSubmittedBobot = Number.isInteger(totalSubmittedBobot) ? String(totalSubmittedBobot) : totalSubmittedBobot.toFixed(1);
  const scopeType = kpiTab === "group" ? "group" : "unit";
  const scopeName = kpiTab === "group" ? selectedGroup : companyUnit;
  const workflowStage = resolveEffectiveKpiBusinessStage(scopeType, scopeName, currentScopeStatus);
  const unitApprovers = kpiTab === "gm" ? resolveKpiUnitApproverChain(companyUnit, currentScopeStatus) : null;
  const approvalStatus: ApprovalStatus =
    workflowStage === "validated"
      ? "approved"
      : workflowStage === "unsubmitted"
      ? validationMap[currentKey] ?? "pending_validator"
      : workflowStage;
  const canCheckCurrentScope =
    workflowStage === "pending_checker" &&
    scopeType === "unit" &&
    canViewerCheckKpiUnit(activeUser, companyUnit, approvalPhase);
  const canApproveCurrentStage =
    scopeType === "unit" &&
    ((workflowStage === "pending_ap1" &&
      canViewerApproveKpiUnitStage(activeUser, companyUnit, "ap1", currentScopeStatus, approvalPhase)) ||
      (workflowStage === "pending_ap2" &&
        canViewerApproveKpiUnitStage(activeUser, companyUnit, "ap2", currentScopeStatus, approvalPhase)));
  const canValidateCurrentScope =
    workflowStage === "pending_validator" &&
    canViewerValidateKpiBusiness(activeUser, approvalPhase);

  const persistScopeStatus = (patch: Record<string, unknown>, auditAction: string, auditDesc: string) => {
    const prevAll = loadPersistedState<Record<string, Record<string, unknown>>>("pa_kpi_business_status_v1", {});
    const mergedEntry = { ...(prevAll[scopeKey] ?? {}), ...patch };
    const nextAll = { ...prevAll, [scopeKey]: mergedEntry };
    safeSetLocalJson("pa_kpi_business_status_v1", nextAll);
    void mergeKvMapRecord("pa_kpi_business_status_v1", scopeKey, mergedEntry);
    savePersistedState("pa_kpi_business_status_v1", nextAll, {
      audit: {
        userId: activeUser.employeeId,
        userName: activeUser.name,
        role: activeUser.role,
        action: auditAction,
        module: "KPI Business",
        subModule: kpiTab === "group" ? "KPI (Group)" : "KPI (Unit)",
        description: auditDesc,
      },
    });
    setBizRefreshTick((t) => t + 1);
    window.dispatchEvent(new Event("appraisal-updated"));
    if (submittedItems.length > 0) {
      const statusText = mergedEntry.approved
        ? "Validated"
        : mergedEntry.stage === "revision"
          ? "Revision"
          : mergedEntry.directorApproved
            ? "Approved by Director"
            : mergedEntry.checked
              ? "Checked by Checker"
            : "Submitted";
      void syncToSupabase({
        kind: "kpi-business",
        id: scopeKey,
        period: "2026",
        items: submittedItems,
        status: statusText,
      });
    }
  };

  const [pendingAction, setPendingAction] = useState<"check" | "approve" | "revision" | null>(null);
  const [showRevisionModal, setShowRevisionModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showCancelValidate, setShowCancelValidate] = useState(false);

  const currentUnitItems = hasSubmittedData ? submittedItems : [];
  const isRsupGroupUnit = (RSUP_GROUP_COMPANIES as readonly string[]).includes(companyUnit);
  const canCreateOrEditKpiUnit = checklist.kpiGroupValidated || checklist.allowParallelKpiUnit;

  const findOwnerAndValidators = () => {
    const users = loadManagedUsers();
    const unitsInSelectedGroup = getMasterUnitsByGroupUidOrName(selectedGroup);
    const targetGroupUnits =
      kpiTab === "group"
        ? (unitsInSelectedGroup.length > 0
            ? unitsInSelectedGroup
            : selectedGroup === "Sambu Group"
            ? [...SAMBU_GROUP_COMPANIES]
            : [...RSUP_GROUP_COMPANIES])
        : getGroupCompaniesForUnit(companyUnit);
    const gmIds = users
      .filter((u) => u.status === "Active" && isGmOrVgmRole(u) && isSameCompanyUnit(u.company, companyUnit))
      .map((u) => u.employeeId);
    const dirIds = users
      .filter((u) => u.status === "Active" && isDirectorRoleOrGrouping(u) && targetGroupUnits.some((gu) => isSameCompanyUnit(u.company, gu)))
      .map((u) => u.employeeId);
    const hrIcfIds = users
      .filter((u) => u.status === "Active" && canUserValidateHrIcf(u))
      .map((u) => u.employeeId);
    const ownerIds = currentScopeStatus?.submittedById
      ? [currentScopeStatus.submittedById]
      : kpiTab === "group"
      ? dirIds
      : gmIds;
    return { ownerIds, gmIds, dirIds, hrIcfIds };
  };

  const handleCheckerChecked = () => {
    try {
      transitionKpiBusinessWorkflow({
        phase: approvalPhase,
        scopeType,
        scopeName,
        actor: activeUser,
        action: "check",
        settingItems: submittedItems,
      });
      setBizRefreshTick((t) => t + 1);
      setPendingAction(null);
      setSuccessMessage(`KPI (Unit) ${companyUnit} berhasil berstatus Checked dan diteruskan ke HR ICF untuk tahap Validate.`);
      setShowSuccess(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memproses Checked.");
    }
  };

  const handleDirectorApprove = () => {
    try {
      const completedStage = workflowStage === "pending_ap1" ? "AP1" : "AP2";
      const updated = transitionKpiBusinessWorkflow({
        phase: approvalPhase,
        scopeType: "unit",
        scopeName: companyUnit,
        actor: activeUser,
        action: "approve",
        settingItems: submittedItems,
      });
      setBizRefreshTick((t) => t + 1);
      setPendingAction(null);
      const afterStage = resolveEffectiveKpiBusinessStage("unit", companyUnit, updated);
      setSuccessMessage(
        afterStage === "validated"
          ? approvalPhase === "setting"
            ? `KPI (Unit) ${companyUnit} berhasil disetujui pada tahap ${completedStage} dan kini resmi berstatus Validated serta otomatis tersedia di Measurement → KPI Tracking.`
            : `KPI Tracking (Unit) ${companyUnit} berhasil disetujui pada tahap ${completedStage} dan kini resmi berstatus Validated.`
          : `KPI (Unit) ${companyUnit} berhasil diproses pada tahap ${completedStage} dan diteruskan ke Approver 2 (AP2).`,
      );
      setShowSuccess(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memproses approval.");
    }
  };

  const handleValidate = () => {
    try {
      const updated = transitionKpiBusinessWorkflow({
        phase: approvalPhase,
        scopeType,
        scopeName,
        actor: activeUser,
        action: "validate",
        settingItems: submittedItems,
      });
      if (approvalPhase === "setting" && kpiTab === "group") {
        const nextChecklist = { ...checklist, kpiGroupValidated: true };
        setChecklist(nextChecklist);
        saveKpiValidationChecklist(String(selectedYear), nextChecklist, selectedGroup);
      }
      setBizRefreshTick((t) => t + 1);
      setPendingAction(null);
      const afterStage = resolveEffectiveKpiBusinessStage(scopeType, scopeName, updated);
      setSuccessMessage(
        afterStage === "validated"
          ? approvalPhase === "setting"
            ? `KPI ${kpiTab === "group" ? "(Group)" : `(Unit) ${companyUnit}`} berhasil berstatus Validated dan otomatis tersedia di Measurement → KPI Tracking.`
            : `KPI Tracking ${kpiTab === "group" ? "(Group)" : `(Unit) ${companyUnit}`} berhasil berstatus Validated.`
          : `KPI (Unit) ${companyUnit} berhasil divalidasi oleh HR ICF dan diteruskan ke rantai approval ${afterStage === "pending_ap1" ? "AP1" : "AP2"}.`,
      );
      setShowSuccess(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memproses validasi.");
    }
  };

  const handleCancelValidate = () => {
    if (isDirector) {
      persistScopeStatus(
        { submitted: true, checked: true, directorApproved: false, approved: false, stage: "pending_director" },
        "Update",
        `Director ${activeUser.name} cancelled approval for KPI (Unit) ${companyUnit}`,
      );
    } else {
      persistScopeStatus(
        { submitted: true, checked: true, directorApproved: kpiTab === "gm", approved: false, stage: "pending_validator" },
        "Update",
        `HR ICF ${activeUser.name} cancelled validation for ${kpiTab === "group" ? "KPI (Group)" : `KPI (Unit) ${companyUnit}`}`,
      );
    }
    setShowCancelValidate(false);
    setSuccessMessage(
      isDirector
        ? "Approval Director telah dibatalkan. KPI (Unit) kembali ke status Pending Approval."
        : `Validation dibatalkan. KPI ${kpiTab === "group" ? "(Group)" : "(Unit)"} kembali ke status Pending Validation.`,
    );
    setShowSuccess(true);
  };

  const handleRevision = (note: string) => {
    try {
      transitionKpiBusinessWorkflow({
        phase: approvalPhase,
        scopeType,
        scopeName,
        actor: activeUser,
        action: "revision",
        revisionNote: note,
        settingItems: submittedItems,
      });
      setBizRefreshTick((t) => t + 1);
      setShowRevisionModal(false);
      setSuccessMessage(`Permintaan revisi telah dikirim ke penyusun KPI ${kpiTab === "group" ? "(Group)" : "(Unit)"}.`);
      setShowSuccess(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal meminta revisi.");
    }
  };

  const handleExport = () => {
    const exportSource = hasSubmittedData ? submittedItems : [];
    const isGroupExport = kpiTab === "group";
    const monthShorts = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const monthKeys = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
    const yrSuffix = String(selectedYear).slice(-2);
    const monthCols = monthShorts.map((m) => `${m}-${yrSuffix}`);
    const headers = isGroupExport
      ? ["No","Perspektif","KPI","Satuan","Formula Setahun","Scope","Bobot","Definisi","Source","Baseline 2025","Target 2026","Polaritas","Detail Formula","Keterangan","Periode Tracking","Mode Indikator",...monthCols,"FC","PC","CC"]
      : ["No","Perspektif","KPI","Satuan","Formula Setahun","Bobot","Definisi","Source","Baseline 2025","Target 2026","Polaritas","Detail Formula","Keterangan","Periode Tracking","Mode Indikator",...monthCols];
    const colWidths = isGroupExport
      ? [7, 16, 30, 14, 16, 22, 10, 34, 22, 14, 14, 12, 34, 22, 16, 15, ...monthCols.map(() => 11), 20, 20, 20]
      : [7, 16, 30, 14, 16, 10, 34, 22, 14, 14, 12, 34, 22, 16, 15, ...monthCols.map(() => 11)];
    const rowsOut: StyledExcelCell[][] = [
      headers.map((h) => ({
        value: h,
        style: { bg: EXCEL_THEME.headerNavyBg, fg: EXCEL_THEME.white, bold: true, align: "center", borderColor: "334155" },
      })),
    ];
    const merges: StyledExcelMerge[] = [];
    const rowHeights: Record<number, number> = { 0: 28 };
    const sections = Array.from(new Set(exportSource.map((i) => i.section)));
    let flatIdx = 0;
    sections.forEach((sec) => {
      const meta = (kpiTab === "group" ? CORP_SECTION_META_BIZ[sec] : CORP_SECTION_META_GM[sec]) ?? CORP_SECTION_META_BIZ[sec] ?? { label: sec, bobot: "—", bg: "#1565C0" };
      const bannerRow = rowsOut.length;
      rowsOut.push(
        headers.map((_, ci) => ({
          value: ci === 0 ? `${sec}. ${meta.label} — Bobot ${meta.bobot}` : "",
          style: { bg: meta.bg, fg: EXCEL_THEME.white, bold: true, align: "left", borderColor: meta.bg },
        })),
      );
      rowHeights[bannerRow] = 24;
      merges.push({ sRow: bannerRow, sCol: 0, eRow: bannerRow, eCol: headers.length - 1 });
      exportSource.filter((k) => k.section === sec).forEach((i) => {
        const rawRec = i as unknown as Record<string, unknown>;
        const indMode =
          rawRec.indicatorMode === "color" || i.colorIndicator
            ? "Warna"
            : rawRec.indicatorMode === "ratio"
            ? rawRec.ratioType === "news"
              ? "Rasio Berita"
              : rawRec.ratioType === "custom"
              ? "Rasio Custom"
              : "Rasio"
            : "Numeric";
        const blockedSet = new Set<number>(Array.isArray(i.blockedMonths) ? i.blockedMonths : []);
        const recMonthlyTargets = (rawRec.monthlyTargets && typeof rawRec.monthlyTargets === "object" ? rawRec.monthlyTargets : null) as Record<string, string> | null;
        const mVals = monthKeys.map((mk, mIdx) =>
          blockedSet.has(mIdx) ? "Inactive" : (recMonthlyTargets?.[mk] ?? recMonthlyTargets?.[monthShorts[mIdx]] ?? ""),
        );
        const roleFields: Array<[keyof KPISetting, string]> = [
          ["coo", "COO"],
          ["gmVgmIndustry", "GM Industry"],
          ["gmVgmPerkebunan", "GM Perkebunan"],
          ["gmAsd", "GM ASD"],
          ["gmRstm", "GM RSTM"],
          ["gmGhs", "GM GHS"],
        ];
        const cmap = (rawRec.cascadingMap && typeof rawRec.cascadingMap === "object" ? rawRec.cascadingMap : null) as Record<string, string> | null;
        const collectRoles = (code: "FC" | "PC" | "CC") =>
          cmap && Object.values(cmap).some(Boolean)
            ? Object.entries(cmap).filter(([, v]) => v === code).map(([k]) => k).join(", ")
            : roleFields.filter(([k]) => i[k] === code).map(([, lbl]) => lbl).join(", ");
        const vals = isGroupExport
          ? [i.no, i.perspektif, i.kpi, i.satuan, i.formula, i.scope ?? "", i.bobot, i.definisi, i.source, i.baseline2025, i.target2026, i.polaritas, i.detailFormula, i.keterangan ?? "", i.trackingPeriod ?? "Bulan", indMode, ...mVals, collectRoles("FC"), collectRoles("PC"), collectRoles("CC")]
          : [i.no, i.perspektif, i.kpi, i.satuan, i.formula, i.bobot, i.definisi, i.source, i.baseline2025, i.target2026, i.polaritas, i.detailFormula, i.keterangan ?? "", i.trackingPeriod ?? "Bulan", indMode, ...mVals];
        rowsOut.push(
          vals.map((val, ci) => {
            return { value: val, style: inferSystemCellStyle(headers[ci], val, flatIdx) };
          }),
        );
        rowHeights[rowsOut.length - 1] = 28;
        flatIdx++;
      });
    });
    const fileTag = kpiTab === "group" ? "RSUP_Group" : companyUnit.replace(/[^a-zA-Z0-9]+/g, "_");
    exportStyledXLSX(`KPI_Business_${fileTag}_${selectedYear}.xlsx`, {
      sheetName: kpiTab === "group" ? "KPI Group" : "KPI Unit",
      colWidths,
      rowHeights,
      rows: rowsOut,
      merges,
    });
  };

  const statusBadge = () => {
    if (!hasSubmittedData) {
      if (currentScopeStatus?.stage === "revision") {
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-bold"><RotateCcw className="w-3.5 h-3.5" />Revision Requested</span>;
      }
      return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 text-gray-500 text-xs font-bold">Belum Ada Pengajuan</span>;
    }
    if (approvalStatus === "approved") return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold"><CheckCircle2 className="w-3.5 h-3.5" />{kpiTab === "group" ? "Validated (HR ICF)" : "Validated"}</span>;
    if (approvalStatus === "revision") return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-bold"><RotateCcw className="w-3.5 h-3.5" />Revision Requested</span>;
    if (approvalStatus === "pending_checker") {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-100 text-teal-800 text-xs font-bold">
          <ShieldCheck className="w-3.5 h-3.5" /> Pending Approval Check KPI Unit
        </span>
      );
    }
    if (approvalStatus === "pending_ap1" || approvalStatus === "pending_ap2") {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold">
          <UserCheck className="w-3.5 h-3.5" /> Pending {approvalStatus === "pending_ap1" ? "Approval 1" : "Approval 2"}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-bold">
        Submitted · Pending HR ICF Validate
      </span>
    );
  };

  return (
    <div className="w-full flex flex-col gap-6">
      <div>
        <h1 className="text-[28px] font-bold text-[#1A284F] mb-1">KPI Business — Approval &amp; Validation</h1>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-gray-500 text-sm">2026 Performance Appraisal — KPI Configuration &amp; Approval</p>

        </div>
      </div>

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="inline-flex w-fit rounded-xl border border-slate-200 bg-slate-50 p-1">
          {([
            ["setting", "KPI Setting"],
            ["measurement", "KPI Tracking"],
          ] as const).map(([phase, label]) => (
            <button
              key={phase}
              type="button"
              onClick={() => {
                setApprovalPhase(phase);
                if (typeof window !== "undefined") {
                  const url = new URL(window.location.href);
                  if (phase === "measurement") url.searchParams.set("phase", "tracking");
                  else url.searchParams.delete("phase");
                  window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
                }
                setBizRefreshTick((tick) => tick + 1);
              }}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                approvalPhase === phase
                  ? "bg-white text-[#1A284F] shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Collapsible Year Filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowYearFilter((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
              showYearFilter
                ? "border-[#1A284F] bg-[#1A284F]/5 text-[#1A284F]"
                : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#1A284F]" />
            <span>Year: <strong>{selectedYear}</strong></span>
            {selectedYear === activeCycleYearNum && (
              <span className="px-1.5 py-0.5 bg-emerald-500 text-white text-[10px] font-bold rounded">
                Current Year
              </span>
            )}
            {showYearFilter ? (
              <ChevronUp className="w-3.5 h-3.5 text-gray-400" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            )}
          </button>
          {showYearFilter && (
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
              <label className="text-xs font-semibold text-gray-500 whitespace-nowrap">Pilih Tahun</label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="text-xs border border-gray-200 rounded-lg px-3 py-1.5 text-gray-700 bg-white outline-none focus:border-[#1A284F] focus:ring-1 focus:ring-[#1A284F]/20 transition-all"
              >
                {(yearOptions.length > 0 ? yearOptions : YEAR_OPTIONS).map((y) => (
                  <option key={y} value={y}>
                    {y}{y === activeCycleYearNum ? " (Current Year)" : ""}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Tab header */}
      <div className="flex gap-1 border-b border-gray-200">
        {(["group", "gm"] as const)
          .filter((tab) => (tab === "group" ? canCheckerSeeGroupTab : canCheckerSeeUnitTab))
          .map((tab) => (
          <button
            key={tab}
            onClick={() => setKpiTab(tab)}
            className={`px-6 py-3 text-sm font-semibold border-b-2 transition-colors ${
              kpiTab === tab
                ? "border-[#1A284F] text-[#1A284F]"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab === "group" ? "KPI (Group)" : "KPI (Unit)"}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-5">
        {kpiTab === "group" && allowedGroups.length > 1 && (
          <div className="flex items-center gap-2 flex-wrap bg-slate-50/70 border border-slate-200/80 rounded-xl px-3.5 py-2.5">
            <span className="text-xs font-semibold text-slate-500 mr-1">Group:</span>
            {allowedGroups.map((grp) => {
              const isActiveGrp = selectedGroup === grp;
              const hasSub = Boolean(bizStatusMapLive[`corporate-${grp}`]?.submitted);
              return (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setSelectedGroup(grp)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    isActiveGrp
                      ? "bg-sky-100 text-[#1A284F] border-sky-300 shadow-xs"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-sky-50/70 hover:text-sky-800 hover:border-sky-200"
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${hasSub ? "bg-emerald-500" : "bg-slate-300"}`} />
                  <span>{grp}</span>
                </button>
              );
            })}
          </div>
        )}
        {kpiTab === "gm" && (
          <div className="flex items-center gap-2 flex-wrap bg-slate-50/70 border border-slate-200/80 rounded-xl px-3.5 py-2.5">
            <span className="text-xs font-semibold text-slate-500 mr-1">Company Unit:</span>
            {allowedUnits.map((u) => {
              const isActiveUnit = companyUnit === u;
              const hasSub = Boolean(bizStatusMapLive[`unit-${u}`]?.submitted);
              return (
                <button
                  key={u}
                  type="button"
                  onClick={() => handleCompanyUnitChange(u)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                    isActiveUnit
                      ? "bg-sky-100 text-[#1A284F] border-sky-300 shadow-xs"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-sky-50/70 hover:text-sky-800 hover:border-sky-200"
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${hasSub ? "bg-emerald-500" : "bg-slate-300"}`} />
                  <span>{u}</span>
                </button>
              );
            })}
          </div>
        )}
        {/* Sub-header */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3 flex-wrap">
            {statusBadge()}
            <ApproverFlowTags
              ap1={{ name: currentScopeStatus?.ap1ApprovedBy || unitApprovers?.ap1User?.name, status: currentScopeStatus?.ap1Approved ? "Approved" : undefined, pending: workflowStage === "pending_ap1" }}
              ap2={{ name: currentScopeStatus?.ap2ApprovedBy || unitApprovers?.ap2User?.name, status: currentScopeStatus?.ap2Approved ? "Approved" : undefined, pending: workflowStage === "pending_ap2" }}
            />
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#1A284F]/5 rounded-lg">
              <span className="text-xs font-bold text-[#1A284F]">Total KPI:</span>
              <span className="text-sm font-bold text-[#1A284F]">
                {hasSubmittedData ? submittedItems.length : 0}
              </span>
            </div>
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${hasSubmittedData && Math.round(totalSubmittedBobot * 100) === 10000 ? "bg-green-50" : "bg-orange-50"}`}>
              <span className={`text-xs font-bold ${hasSubmittedData && Math.round(totalSubmittedBobot * 100) === 10000 ? "text-green-700" : "text-orange-700"}`}>Total Bobot:</span>
              <span className={`text-sm font-bold ${hasSubmittedData && Math.round(totalSubmittedBobot * 100) === 10000 ? "text-green-700" : "text-orange-700"}`}>{hasSubmittedData ? formattedSubmittedBobot : 0}%</span>
              {(!hasSubmittedData || Math.round(totalSubmittedBobot * 100) !== 10000) && (
                <span className="text-[10px] text-orange-600">(should be 100%)</span>
              )}
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-100 rounded-lg text-xs text-[#1A284F]">
              <UserCheck className="w-3.5 h-3.5 text-blue-600" />
              <span className="font-semibold">Penyusun:</span>
              <span>
                {currentScopeStatus?.submittedBy
                  ? currentScopeStatus.submittedBy
                  : kpiTab === "group"
                  ? `Direktur — ${selectedGroup}`
                  : `General Manager (GM) — ${companyUnit}`}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">

            {!hasSubmittedData ? null : approvalStatus === "pending_checker" ? (
              canCheckCurrentScope ? (
                <>
                  <button
                    type="button"
                    onClick={() => setShowRevisionModal(true)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold border-2 border-orange-400 text-orange-600 hover:bg-orange-50 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" /> Revision
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingAction("check")}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-teal-600 text-white hover:bg-teal-700 transition-colors shadow-sm cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" /> Checked
                  </button>
                </>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200">
                  <ShieldCheck className="w-4 h-4 text-teal-600" /> Menunggu Pemeriksaan Checker
                </span>
              )
            ) : approvalStatus === "pending_ap1" || approvalStatus === "pending_ap2" ? (
              canApproveCurrentStage ? (
                <>
                  <button
                    onClick={() => setShowRevisionModal(true)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold border-2 border-orange-400 text-orange-600 hover:bg-orange-50 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" /> Revision
                  </button>
                  <button
                    onClick={() => setPendingAction("approve")}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[#1A284F] text-white hover:bg-[#243869] transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Approve {approvalStatus === "pending_ap1" ? "AP1" : "AP2"}
                  </button>
                </>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200">
                  <UserCheck className="w-4 h-4 text-blue-600" /> Menunggu {approvalStatus === "pending_ap1" ? "Approval 1" : "Approval 2"}
                </span>
              )
            ) : approvalStatus === "approved" ? (
              null
            ) : (
              canValidateCurrentScope ? (
                <>
                  <button
                    onClick={() => setShowRevisionModal(true)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold border-2 border-orange-400 text-orange-600 hover:bg-orange-50 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" /> Revision
                  </button>
                  <button
                    onClick={() => setPendingAction("approve")}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-green-600 text-white hover:bg-green-700 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Validate
                  </button>
                </>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                  <CheckCircle2 className="w-4 h-4 text-amber-600" /> Menunggu Validasi HR ICF
                </span>
              )
            )}
            {!isPureChecker && (
              <button onClick={handleExport}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 transition-all">
                <Download className="w-4 h-4" /> Download
              </button>
            )}
          </div>
        </div>

        {selectedYear !== activeCycleYearNum ? (() => {
          const arch = loadCycleArchiveSnapshot(selectedYear);
          const archItems = (arch?.kpiBusinessSettingByScope?.[scopeKey] ?? []) as unknown as KPISetting[];
          const archTrkMonths = arch?.kpiBusinessTrackingMonthsByScope?.[trackingScopeKey] ?? [];
          const archTrkCells = arch?.kpiBusinessTrackingCellsByScope?.[trackingScopeKey] ?? {};
          if (!arch || archItems.length === 0) {
            return (
              <div className="flex flex-col items-center justify-center gap-2 py-16 rounded-xl border border-dashed border-gray-200 bg-gray-50/50 text-center px-6">
                <p className="text-sm font-bold text-gray-500">Belum ada arsip KPI Business untuk tahun {selectedYear} — {scopeName}</p>
              </div>
            );
          }
          return approvalPhase === "measurement" ? (
            <KPITableView
              kpiItems={mapStoredSettingRowsToTrackingItems(archItems as unknown as Array<Record<string, unknown>>)}
              months={archTrkMonths.map((m) => ({ ...m, cells: m.cells ?? {} }))}
              cells={archTrkCells}
              ownerEmployeeId={trackingScopeKey}
              showMonthlyTargetDetails
              targetYear={selectedYear}
            />
          ) : kpiTab === "group" ? (
            <BusinessKPITable items={archItems} year={selectedYear} />
          ) : (
            <GMKPITable items={archItems} year={selectedYear} />
          );
        })() : approvalPhase === "measurement" ? (
          hasSubmittedData ? (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-cyan-200 bg-cyan-50/60 px-4 py-3 text-xs text-cyan-900">
                <span className="font-bold">Bulan diajukan:</span>
                {(currentScopeStatus?.submittedMonths ?? trackingSnapshot.months.map((month) => month.label)).map((month) => (
                  <span key={month} className="rounded-full border border-cyan-200 bg-white px-2.5 py-1 font-semibold">
                    {month}
                  </span>
                ))}
              </div>
              <KPITableView
                kpiItems={mapStoredSettingRowsToTrackingItems(submittedItems as unknown as Array<Record<string, unknown>>)}
                months={trackingSnapshot.months}
                cells={trackingSnapshot.cellsMap}
                ownerEmployeeId={trackingScopeKey}
                showMonthlyTargetDetails
                targetYear={selectedYear}
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 py-16 rounded-xl border border-dashed border-gray-200 bg-gray-50/50 text-center px-6">
              <p className="text-sm font-bold text-gray-500">
                Belum ada pengajuan KPI Tracking — {scopeName}
              </p>
              <p className="text-xs text-gray-400">
                Data tracking akan tampil setelah Owner atau delegasi aktif melakukan Submit.
              </p>
            </div>
          )
        ) : kpiTab === "group" ? (() => {
          const groupSubmitted = Boolean(currentScopeStatus?.submitted);
          const groupItems = submittedItems;
          return groupSubmitted && groupItems.length > 0 ? (
            <BusinessKPITable items={groupItems} year={selectedYear} />
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 py-16 rounded-xl border border-dashed border-gray-200 bg-gray-50/50 text-center px-6">
              <p className="text-sm font-bold text-gray-500">Belum ada pengajuan KPI (Group) — {selectedGroup}</p>
              <p className="text-xs text-gray-400">Data KPI (Group) akan tampil di sini setelah Director melakukan Submit KPI (Group) untuk {selectedGroup}.</p>
            </div>
          );
        })() : kpiTab === "gm" ? (() => {
          const unitSubmitted = Boolean(currentScopeStatus?.submitted);
          const unitItems = submittedItems;
          if (!unitSubmitted && isRsupGroupUnit && !canCreateOrEditKpiUnit) {
            return (
              <div className="flex flex-col items-center justify-center gap-3 py-16 rounded-xl border border-amber-200 bg-amber-50/50 text-center px-6">
                <p className="text-sm font-bold text-amber-900">
                  KPI Unit {companyUnit} Belum Dapat Dibuat
                </p>
                <p className="text-xs text-amber-800 max-w-lg">
                  Sesuai aturan Bagian IV Poin 6, KPI Unit hanya bisa dibuat jika KPI Group sudah berstatus Validated atau Checklist Mode Paralel diaktifkan di menu <strong>/hr/modules</strong>.
                </p>
              </div>
            );
          }
          return unitSubmitted && unitItems.length > 0 ? (
            <GMKPITable items={unitItems} year={selectedYear} />
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 py-16 rounded-xl border border-dashed border-gray-200 bg-gray-50/50 text-center px-6">
              <p className="text-sm font-bold text-gray-500">Belum ada pengajuan KPI (Unit) — {companyUnit}</p>
              <p className="text-xs text-gray-400">Data KPI (Unit) akan tampil di sini setelah GM {companyUnit} melakukan Submit KPI (Unit).</p>
            </div>
          );
        })() : (
          <div className="flex flex-col items-center justify-center gap-3 py-20 rounded-xl border border-dashed border-gray-200 bg-gray-50/50">
            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
              <FileSearch className="w-6 h-6 text-gray-400" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-gray-500">Empty Data</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {selectedYear !== CURRENT_YEAR
                  ? <>No KPI data available for year <span className="font-medium">{selectedYear}</span></>
                  : <>No KPI data available for <span className="font-medium">{companyUnit}</span></>}
              </p>
            </div>
          </div>
        )}

        {/* Lampiran KPI milik pengajuan KPI Group / KPI Unit */}
        {hasSubmittedData && scopeAttachments.length > 0 && (
          <div className="rounded-xl border border-sky-200/80 bg-sky-50/40 p-4 flex flex-col gap-2.5">
            <div className="flex items-center gap-2 flex-wrap">
              <Paperclip className="w-4 h-4 text-sky-700" />
              <span className="text-xs font-bold text-[#1A284F] uppercase tracking-wide">Lampiran KPI</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                {scopeAttachments.length} file terlampir
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {scopeAttachments.map((att) => (
                <div
                  key={att.id}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-sky-200 text-xs text-gray-700 shadow-2xs"
                >
                  <Paperclip className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span className="font-medium text-[#1A284F] truncate max-w-[240px]" title={att.name}>
                    {att.name}
                  </span>
                  {att.url && (
                    <button
                      type="button"
                      onClick={() => setPreviewAttachment(att)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1A284F]/10 text-[#1A284F] hover:bg-[#1A284F] hover:text-white text-[10px] font-semibold transition-colors cursor-pointer"
                    >
                      <Eye className="w-3 h-3" /> Lihat
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {pendingAction === "check" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 relative">
            <button
              type="button"
              onClick={() => setPendingAction(null)}
              className="absolute top-4 right-4 w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition-colors"
            >
              <X className="w-4 h-4 text-gray-500" />
            </button>
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-teal-50 mx-auto mb-5">
              <ShieldCheck className="w-7 h-7 text-teal-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 text-center mb-1">
              Konfirmasi Checked — KPI (Unit)
            </h3>
            <p className="text-sm text-gray-500 text-center mb-1">
              Anda akan menandai pengajuan <span className="font-semibold text-gray-800">KPI (Unit)</span> sebagai <span className="font-semibold text-teal-700">Checked</span> untuk:
            </p>
            <p className="text-sm font-semibold text-[#1A284F] text-center mb-6">
              {companyUnit} · {selectedYear}
            </p>
            <div className="flex items-start gap-3 px-4 py-3 bg-teal-50 border border-teal-200 rounded-xl mb-6">
              <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <p className="text-xs text-teal-900 leading-relaxed">
                Setelah dikonfirmasi <span className="font-bold">Checked</span>, pengajuan diteruskan berurutan ke{" "}
                <span className="font-bold">HR ICF untuk tahap Validate</span>, lalu ke rantai <span className="font-bold">AP1/AP2 milik Owner GM KPI Unit</span>.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setPendingAction(null)}
                className="flex-1 py-2.5 rounded-full border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleCheckerChecked}
                className="flex-1 py-2.5 rounded-full bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" /> Ya, Checked
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingAction === "approve" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 relative">
            <button onClick={() => setPendingAction(null)} className="absolute top-4 right-4 w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition-colors">
              <X className="w-4 h-4 text-gray-500" />
            </button>
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-green-50 mx-auto mb-5">
              <CheckCircle2 className="w-7 h-7 text-green-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 text-center mb-1">
              {canApproveCurrentStage
                ? `Approve ${workflowStage === "pending_ap1" ? "AP1" : "AP2"} — KPI (Unit) ${approvalPhase === "setting" ? "Setting" : "Tracking"}`
                : `Validate KPI ${kpiTab === "group" ? "(Group)" : "(Unit)"} ${approvalPhase === "setting" ? "Setting" : "Tracking"}`}
            </h3>
            <p className="text-sm text-gray-500 text-center mb-1">
              Anda akan {canApproveCurrentStage ? "menyetujui" : "memvalidasi"} <span className="font-semibold text-gray-800">{kpiTab === "group" ? "KPI (Group)" : "KPI (Unit)"}</span> untuk
            </p>
            <p className="text-sm font-semibold text-[#1A284F] text-center mb-6">{scopeName} · {selectedYear}</p>
            <div className="flex items-start gap-3 px-4 py-3 bg-green-50 border border-green-200 rounded-xl mb-6">
              <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
              <p className="text-xs text-green-800">
                {canApproveCurrentStage
                  ? workflowStage === "pending_ap1" && resolveKpiUnitApproverChain(companyUnit, currentScopeStatus).hasAp2 && !resolveKpiUnitApproverChain(companyUnit, currentScopeStatus).sameAp1Ap2
                    ? <>Setelah tahap <span className="font-bold">AP1</span> selesai, KPI (Unit) akan diteruskan ke <span className="font-bold">Approver 2 (AP2)</span> untuk tahap akhir.</>
                    : approvalPhase === "setting"
                    ? <>Setelah tahap akhir ini disetujui, KPI (Unit) resmi berstatus <span className="font-bold">Validated</span> dan otomatis tersedia di Measurement → KPI Tracking.</>
                    : <>Setelah tahap akhir ini disetujui, bulan tracking KPI (Unit) yang diajukan resmi berstatus <span className="font-bold">Validated</span> dan terkunci.</>
                  : kpiTab === "gm"
                  ? <>Setelah divalidasi oleh HR ICF, pengajuan KPI (Unit) akan diteruskan berurutan ke <span className="font-bold">AP1 → AP2</span> mengikuti hirarki approval GM hingga selesai (<span className="font-bold">Validated</span>).</>
                  : approvalPhase === "setting"
                  ? <>Once validated by HR ICF, this KPI setting will be marked as <span className="font-bold">Validated</span> and auto-created in Measurement → KPI Tracking.</>
                  : <>Setelah divalidasi oleh HR ICF, bulan tracking yang diajukan akan berstatus <span className="font-bold">Validated</span> dan terkunci.</>}
              </p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setPendingAction(null)} className="flex-1 py-2.5 rounded-full border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
                Cancel
              </button>
              <button
                onClick={canApproveCurrentStage ? handleDirectorApprove : handleValidate}
                className={`flex-1 py-2.5 rounded-full text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 ${
                  canApproveCurrentStage ? "bg-[#1A284F] hover:bg-[#243869]" : "bg-green-600 hover:bg-green-700"
                }`}
              >
                <CheckCircle2 className="w-4 h-4" /> {canApproveCurrentStage ? "Confirm Approve" : "Confirm Validate"}
              </button>
            </div>
          </div>
        </div>
      )}
      {showRevisionModal && <RevisionModal onCancel={() => setShowRevisionModal(false)} onConfirm={handleRevision} />}
      {showSuccess && <SuccessModal message={successMessage} onClose={() => setShowSuccess(false)} />}

      {showCancelValidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 relative">
            <button onClick={() => setShowCancelValidate(false)} className="absolute top-4 right-4 w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition-colors">
              <X className="w-4 h-4 text-gray-500" />
            </button>
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-red-50 mx-auto mb-5">
              <RotateCcw className="w-7 h-7 text-red-500" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 text-center mb-1">Cancel Validation</h3>
            <p className="text-sm text-gray-500 text-center mb-1">
              You are about to cancel validation for <span className="font-semibold text-gray-800">{kpiTab === "group" ? "KPI Group" : "KPI Unit"}</span>
            </p>
            <p className="text-sm font-semibold text-[#1A284F] text-center mb-6">{companyUnit} · {selectedYear}</p>
            <div className="flex items-start gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl mb-6">
              <X className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <p className="text-xs text-red-800">This will revert the status to <span className="font-bold">Pending Validation</span>. The Revision, Validate, and Download actions will become available again.</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowCancelValidate(false)} className="flex-1 py-2.5 rounded-full border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
                Keep Validated
              </button>
              <button onClick={handleCancelValidate} className="flex-1 py-2.5 rounded-full bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition-colors flex items-center justify-center gap-2">
                <RotateCcw className="w-4 h-4" /> Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {previewAttachment && (
        <EvidenceViewerModal
          name={previewAttachment.name}
          url={previewAttachment.url}
          mimeType={previewAttachment.mimeType}
          subtitle="Lampiran KPI Business"
          onClose={() => setPreviewAttachment(null)}
        />
      )}
    </div>
  );
}
