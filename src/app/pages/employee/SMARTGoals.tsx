// @refresh reset
import React, { useEffect, useRef, useState } from "react";
import { useBlocker } from "react-router";
import { Plus, Trash2, Eye, CheckCircle2, FileText, Edit3, Send, Info, AlertTriangle } from "lucide-react";
import {
  SMART_GOAL_COLORS,
  formatSmartGoalAttainableVertical,
  formatSmartGoalBuktiVertical,
  formatSmartGoalMeasurableForDisplay,
  formatSmartGoalMeasurableVertical,
  formatSmartGoalTargetSummaryFromPoints,
  formatSmartGoalTimely,
  getSmartGoalMonthYearOptions,
  loadSubmittedGoals,
  normalizeSmartGoalsList,
  normalizeSmartGoalColor,
  parseSmartGoalAttainablePoints,
  parseSmartGoalBuktiPoints,
  parseSmartGoalMeasurablePoints,
  parseSmartGoalTimely,
  sanitizeSmartGoalNumericString,
  splitSmartGoalLegacyMeasurable,
  saveSubmittedGoals,
  type SmartGoalMeasurablePoint,
  type SmartGoalPolaritas,
  type SmartGoalTargetFormat,
} from "../shared/smartGoalsStore";
import { deriveFourStepDisplayStatus, loadWorkflowRecords, normalizeEmployeeId, type WorkflowRecord } from "../shared/appraisalWorkflowStore";
import { loadManagedUsers, useAuthStore, type ManagedUser } from "../../store/authStore";
import { fetchEmployeeSmartGoalsLive, refreshKvKeysFromBackend } from "../../services/supabaseClient";
import { DELEGATION_EVENT, getReceivedWorkspaceDelegations, type DelegationAccess } from "../../store/delegationStore";
import { DelegatedWorkspaceBanner } from "../../components/approval/DelegatedWorkspaceBanner";
import { ModuleApprovalStatusBar } from "../../components/ModuleApprovalStatusBar";
import { useSelectedAppraisalYear } from "../../components/appraisalYearContext";
import { ApproverNotesHistory } from "../../components/ApproverNotesHistory";
import ExportImportButton from "../../components/ExportImportButton";
import { EXCEL_THEME, exportStyledXLSX, parseXLSXMatrix, type StyledExcelCell, type StyledExcelMerge } from "../../utils/excelUtils";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../components/ui/tooltip";
import { getActiveAppraisalYear, getMinimumSmartGoalsForCompanyUnit } from "../hr/ModuleActivation";

const MIN_GOALS_WORD_ID: Record<number, string> = {
  1: "satu",
  2: "dua",
  3: "tiga",
  4: "empat",
  5: "lima",
};

function isGoalCompletelyBlank(g: SmartGoal): boolean {
  if (
    Boolean(g.specific?.trim()) ||
    Boolean(g.measurable?.trim()) ||
    Boolean(g.attainable?.trim()) ||
    Boolean(g.relevant?.trim()) ||
    Boolean(g.timely?.trim()) ||
    Boolean(g.bukti?.trim()) ||
    Boolean(g.target?.trim())
  ) {
    return false;
  }
  if (
    Array.isArray(g.measurablePoints) &&
    g.measurablePoints.some((p) => Boolean(p.prefixText?.trim()) || Boolean(p.targetValue?.trim()) || Boolean(p.suffixText?.trim()))
  ) {
    return false;
  }
  if (Array.isArray(g.buktiPoints) && g.buktiPoints.some((b) => Boolean(String(b ?? "").trim()))) {
    return false;
  }
  if (Array.isArray(g.actionPlans) && g.actionPlans.some((ap) => Boolean(ap.description?.trim()))) {
    return false;
  }
  return true;
}

function alignDraftGoalsToMinCount(list: SmartGoal[], minCount: number, allowBlankShrink: boolean): SmartGoal[] {
  if (allowBlankShrink && list.length > 0 && list.every(isGoalCompletelyBlank) && list.length !== minCount) {
    return Array.from({ length: minCount }, (_, idx) => newGoal(idx + 1));
  }
  if (list.length < minCount) {
    const padded = [...list];
    while (padded.length < minCount) {
      padded.push(newGoal(padded.length + 1));
    }
    return padded.map((g, idx) => ({ ...g, label: `Goals ${idx + 1}` }));
  }
  return list;
}

// ─── Types ────────────────────────────────────────────────────────────────────

export type ActionPlanStatus = "Belum dilaksanakan" | "Sedang dilaksanakan" | "Selesai";

export interface ActionPlan {
  id: number;
  description: string;
}

export interface SmartGoal {
  id: number;
  label: string;
  specific: string;
  measurable: string;
  attainable: string;
  relevant: string;
  timely: string;
  bukti: string;
  target: string;
  actionPlans: ActionPlan[];
  measurablePoints?: SmartGoalMeasurablePoint[];
  timelyStartMonth?: string;
  timelyEndMonth?: string;
  timelyNote?: string;
  buktiPoints?: string[];
}

type View = "input" | "preview" | "results";

// ─── Row definitions ──────────────────────────────────────────────────────────

export type RowKey =
  | "specific"
  | "measurable"
  | "attainable"
  | "relevant"
  | "timely"
  | "bukti"
  | "target";

export interface RowDef {
  key: RowKey;
  title: string;
  desc: string;
}

export const ROWS: RowDef[] = [
  {
    key: "specific",
    title: "Specific/Spesifik",
    desc: "Apa hasil yang diinginkan? Tuliskan secara spesifik perubahan yang diharapkan.",
  },
  {
    key: "measurable",
    title: "Measurable/Dapat Diukur",
    desc: "Bagaimana caranya untuk mengukur guna mengetahui pengembangan/peningkatan target?",
  },
  {
    key: "attainable",
    title: "Attainable/Dapat Dicapai",
    desc: "Apa yang harus dilakukan untuk mencapai target? Sumber daya apa yang diperlukan? Bagaimana lingkungan memengaruhi pencapaian tujuan?",
  },
  {
    key: "relevant",
    title: "Relevant/Relevan",
    desc: "Apa tujuan yang ingin dicapai? Apakah tujuan tersebut selaras dengan tujuan organisasi?",
  },
  {
    key: "timely",
    title: "Timely/Tepat Waktu",
    desc: "Kapan batasan waktunya? Apakah batasan waktu yang ditetapkan realistis?",
  },
  {
    key: "bukti",
    title: "Bukti",
    desc: "Apa saja bukti yang dapat menyatakan bahwa smart goal tersebut tercapai/tidak tercapai berdasarkan hasil yang dituliskan?",
  },
];

// ─── Sample data ──────────────────────────────────────────────────────────────

let _id = 1;
let _apId = 1;
const makeGoal = (label: string, data: Omit<SmartGoal, "id" | "label">): SmartGoal => ({
  id: _id++,
  label,
  ...data,
});

export const SAMPLE_GOALS: SmartGoal[] = [
  makeGoal("Goals 1", {
    specific:
      "Meningkatkan keandalan sistem produksi hingga mencapai uptime 99,9% di seluruh server produksi sepanjang tahun 2026.",
    measurable:
      "Uptime dipantau melalui dashboard cloud setiap minggu; laporan bulanan dibandingkan dengan SLA yang disepakati.",
    attainable:
      "Mengimplementasikan mekanisme redundansi dan auto-failover; melibatkan tim DevOps dan vendor infrastruktur cloud.",
    relevant:
      "Keandalan sistem berdampak langsung pada pengalaman pelanggan, reputasi perusahaan, dan kepatuhan terhadap SLA.",
    timely:
      "Target dicapai sebelum akhir Q4 2026 dengan milestone review setiap kuartal.",
    bukti:
      "Laporan uptime bulanan dari dashboard cloud; tidak ada insiden P1 yang melebihi 4 jam downtime selama tahun 2026.",
    target: "Uptime 99,9% di semua server produksi sepanjang 2026",
    actionPlans: [
      { id: _apId++, description: "Implementasi mekanisme auto-failover pada 3 server produksi utama" },
      { id: _apId++, description: "Audit konfigurasi load balancer setiap bulan" },
      { id: _apId++, description: "Pelatihan tim DevOps terkait prosedur disaster recovery" },
    ],
  }),
  makeGoal("Goals 2", {
    specific:
      "Meningkatkan skor Net Promoter Score (NPS) pelanggan hingga mencapai angka 80 atau lebih tinggi.",
    measurable:
      "Survei NPS dilakukan setiap kuartal; hasil dianalisis oleh tim Customer Experience.",
    attainable:
      "Meningkatkan waktu respons dukungan, melatih tim CS, dan memperbaiki kualitas produk berdasarkan feedback pelanggan.",
    relevant:
      "NPS yang tinggi berkorelasi langsung dengan retensi pelanggan, pertumbuhan bisnis, dan rekomendasi organik.",
    timely:
      "Target NPS ≥ 80 dicapai pada Q4 2026; review progres setiap kuartal.",
    bukti:
      "Hasil survei NPS kuartalan; peningkatan skor dari baseline Q1 2026 hingga Q4 2026.",
    target: "NPS ≥ 80 pada akhir Q4 2026 (baseline Q1: 65)",
    actionPlans: [
      { id: _apId++, description: "Perbaikan SLA waktu respons CS dari 24 jam menjadi 4 jam" },
      { id: _apId++, description: "Pelatihan empati dan komunikasi untuk seluruh tim CS (Q1-Q2)" },
    ],
  }),
  makeGoal("Goals 3", {
    specific:
      "Meluncurkan 3 fitur produk utama yang telah direncanakan dalam roadmap produk tahun 2026.",
    measurable:
      "Milestone pengiriman fitur dilacak di Jira; definisi 'selesai' mencakup QA dan deployment ke production.",
    attainable:
      "Kapasitas sprint dialokasikan khusus; tim QA dedicated; koordinasi mingguan antara Product, Engineering, dan Design.",
    relevant:
      "Peluncuran fitur mendorong keunggulan kompetitif, meningkatkan keterlibatan pengguna, dan mendukung target pertumbuhan ARR.",
    timely:
      "Fitur 1 dan 2 diluncurkan Q2 2026; Fitur 3 diluncurkan Q3 2026.",
    bukti:
      "Tiket Jira dengan status 'Done'; release notes yang telah dipublikasikan; feedback awal pengguna pasca-launch.",
    target: "3 fitur utama diluncurkan sesuai roadmap (Fitur 1-2: Q2, Fitur 3: Q3 2026)",
    actionPlans: [
      { id: _apId++, description: "Sprint planning dan alokasi kapasitas untuk Fitur 1 (Jan-Mar)" },
      { id: _apId++, description: "QA testing dan UAT Fitur 1 & 2 sebelum deployment Q2" },
      { id: _apId++, description: "Koordinasi lintas tim untuk pengembangan Fitur 3 (Q2-Q3)" },
    ],
  }),
];

const newGoal = (idx: number): SmartGoal => ({
  id: Date.now() + _id++ * 1000 + Math.floor(Math.random() * 999),
  label: `Goals ${idx}`,
  specific: "",
  measurable: "",
  attainable: "",
  relevant: "",
  timely: "",
  bukti: "",
  target: "",
  actionPlans: [{ id: Date.now() + _apId++ * 1000, description: "" }],
  measurablePoints: [
    {
      id: Date.now() + _apId++ * 1000,
      prefixText: "",
      targetFormat: "numeric",
      targetValue: "",
      suffixText: "",
      polaritas: "Maximize",
    },
  ],
  timelyStartMonth: "",
  timelyEndMonth: "",
  timelyNote: "",
  buktiPoints: [""],
});

const COLOR_CHIP_CLASS: Record<string, string> = {
  Emas: "bg-amber-100 text-amber-900 border-amber-300",
  Biru: "bg-blue-100 text-blue-800 border-blue-300",
  Hijau: "bg-emerald-100 text-emerald-800 border-emerald-300",
  Merah: "bg-red-100 text-red-800 border-red-300",
  Kuning: "bg-yellow-100 text-yellow-900 border-yellow-300",
  Hitam: "bg-slate-800 text-white border-slate-900",
};

// ─── Shared Table ─────────────────────────────────────────────────────────────

function SmartTable({
  goals,
  editable,
  canCreate = true,
  canEdit = true,
  canDelete = true,
  onUpdate,
  onPatchGoal,
  onAdd,
  onRemove,
  onSyncAttainablePlans,
}: {
  goals: SmartGoal[];
  editable: boolean;
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  onUpdate?: (id: number, key: RowKey, val: string) => void;
  onPatchGoal?: (id: number, patch: Partial<SmartGoal>) => void;
  onAdd?: () => void;
  onRemove?: (id: number) => void;
  onSyncAttainablePlans?: (id: number, points: string[]) => void;
}) {
  const activeYear = getActiveAppraisalYear();
  const monthYearOptions = getSmartGoalMonthYearOptions(activeYear);

  const parseAttainablePoints = (g: SmartGoal): string[] => {
    if (Array.isArray(g.actionPlans) && g.actionPlans.length > 0) {
      return g.actionPlans.map((ap) => ap.description ?? "");
    }
    const raw = g.attainable ?? "";
    if (!raw || !raw.trim()) return [""];
    const parts = raw
      .split(/[;\n]+/)
      .map((s) => s.replace(/^\s*\d+\.\s*/, ""))
      .filter((s) => s.length > 0);
    return parts.length > 0 ? parts : [""];
  };

  const getEditableMeasurablePoints = (g: SmartGoal): SmartGoalMeasurablePoint[] => {
    if (Array.isArray(g.measurablePoints) && g.measurablePoints.length > 0) {
      return g.measurablePoints;
    }
    const parsed = parseSmartGoalMeasurablePoints(g);
    if (parsed.length > 0) return parsed;
    const legacyColor = normalizeSmartGoalColor(g.target);
    return [
      {
        id: Number(g.id || 1) * 10000 + 1,
        prefixText: g.measurable || "",
        targetFormat: legacyColor ? "color" : "numeric",
        targetValue: legacyColor || sanitizeSmartGoalNumericString(g.target || ""),
        suffixText: "",
        polaritas: legacyColor ? undefined : "Maximize",
      },
    ];
  };

  const getEditableBuktiPoints = (g: SmartGoal): string[] => {
    if (Array.isArray(g.buktiPoints) && g.buktiPoints.length > 0) {
      return g.buktiPoints;
    }
    const parsed = parseSmartGoalBuktiPoints(g);
    return parsed.length > 0 ? parsed : [""];
  };

  return (
    <div className="overflow-x-auto rounded-none">
      <table
        className="border-collapse w-full text-sm"
        style={{ minWidth: `${Math.max(780, 260 + goals.length * 320)}px` }}
      >
        {/* Header */}
        <thead>
          <tr>
            <th
              className="border-2 border-[#1A284F] bg-[#1A284F] text-white text-center py-3 px-4 font-bold"
              style={{ width: "260px" }}
            >
              SMART Goals
            </th>
            {goals.map((g) => (
              <th
                key={g.id}
                className="border-2 border-[#1A284F] bg-[#1A284F] text-white text-center py-3 px-4 font-bold"
              >
                {editable && (canEdit || canDelete) ? (
                  <div className="flex items-center justify-center gap-2">
                    {canEdit ? (
                      <input
                        value={g.label}
                        onChange={(e) => onUpdate?.(g.id, "label" as RowKey, e.target.value)}
                        className="bg-transparent text-white font-bold text-center border-b border-white/40 outline-none w-24 placeholder-white/50"
                      />
                    ) : (
                      <span>{g.label}</span>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => onRemove?.(g.id)}
                        className="text-white/50 hover:text-red-300 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ) : (
                  g.label
                )}
              </th>
            ))}
            {editable && canCreate && (
              <th className="border-2 border-[#1A284F] bg-[#1A284F] py-3 px-3 w-12">
                <button
                  onClick={onAdd}
                  title="Add column"
                  className="flex items-center justify-center w-7 h-7 rounded-full bg-white/20 hover:bg-white/40 transition-colors mx-auto"
                >
                  <Plus className="w-4 h-4 text-white" />
                </button>
              </th>
            )}
          </tr>
        </thead>

        {/* Body */}
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.key} className={row.key === "target" ? "bg-blue-50/40" : ""}>
              {/* Criteria label cell */}
              <td className={`border-2 border-black align-top px-4 py-4 ${row.key === "target" ? "bg-blue-50" : "bg-white"}`} style={{ width: "260px" }}>
                <p className="font-bold underline text-gray-900 mb-1">{row.title}</p>
                <p className="underline text-gray-700 text-xs leading-relaxed">{row.desc}</p>
              </td>

              {/* Goal input cells */}
              {goals.map((g) => (
                <td key={g.id} className={`border-2 border-black align-top px-3 py-3 ${row.key === "target" ? "bg-blue-50/60" : "bg-white"}`}>
                  {row.key === "measurable" ? (
                    (() => {
                      const mPts = getEditableMeasurablePoints(g);
                      const commitMPts = (nextPts: SmartGoalMeasurablePoint[]) => {
                        const cleaned =
                          nextPts.length > 0
                            ? nextPts
                            : [
                                {
                                  id: Date.now(),
                                  prefixText: "",
                                  targetFormat: "numeric" as SmartGoalTargetFormat,
                                  targetValue: "",
                                  suffixText: "",
                                  polaritas: "Maximize" as SmartGoalPolaritas,
                                },
                              ];
                        const measurableStr = formatSmartGoalMeasurableVertical(cleaned);
                        const targetStr = formatSmartGoalTargetSummaryFromPoints(cleaned);
                        if (onPatchGoal) {
                          onPatchGoal(g.id, {
                            measurablePoints: cleaned,
                            measurable: measurableStr,
                            target: targetStr,
                          });
                        } else {
                          onUpdate?.(g.id, "measurable", measurableStr);
                          onUpdate?.(g.id, "target", targetStr);
                        }
                      };

                      if (editable && canEdit) {
                        return (
                          <div className="flex flex-col gap-2.5">
                            {mPts.map((pt, idx) => {
                              const isColor = pt.targetFormat === "color";
                              const pol = pt.polaritas === "Minimize" ? "Minimize" : "Maximize";
                              return (
                                <div
                                  key={pt.id ?? idx}
                                  className="rounded-lg border border-slate-200 bg-slate-50/50 p-2 flex flex-col gap-1.5"
                                >
                                  <div className="flex items-start gap-1.5">
                                    <span className="mt-1.5 shrink-0 text-xs font-bold text-[#1A284F] w-4 text-right">
                                      {idx + 1}.
                                    </span>
                                    <input
                                      value={pt.prefixText}
                                      onChange={(e) => {
                                        const next = [...mPts];
                                        next[idx] = { ...pt, prefixText: e.target.value };
                                        commitMPts(next);
                                      }}
                                      placeholder="Uraian ukuran (mis. Meningkatkan produksi)"
                                      className="flex-1 min-w-[120px] text-xs border border-gray-200 rounded-md px-2 py-1 outline-none focus:border-[#1A284F] bg-white text-gray-800"
                                    />
                                    {canDelete && (
                                      <button
                                        type="button"
                                        disabled={
                                          mPts.length <= 1 &&
                                          !pt.prefixText &&
                                          !pt.targetValue &&
                                          !pt.suffixText
                                        }
                                        onClick={() =>
                                          commitMPts(
                                            mPts.length > 1
                                              ? mPts.filter((_, i) => i !== idx)
                                              : [
                                                  {
                                                    id: Date.now(),
                                                    prefixText: "",
                                                    targetFormat: "numeric",
                                                    targetValue: "",
                                                    suffixText: "",
                                                    polaritas: "Maximize",
                                                  },
                                                ],
                                          )
                                        }
                                        title="Hapus poin measurable"
                                        className="mt-1 text-gray-400 hover:text-red-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors shrink-0"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>

                                  <div className="pl-5 flex flex-wrap items-center gap-1.5">
                                    <span className="text-[11px] font-semibold text-gray-700 shrink-0">
                                      Target:
                                    </span>
                                    <select
                                      value={pt.targetFormat}
                                      onChange={(e) => {
                                        const nextFmt = e.target.value as SmartGoalTargetFormat;
                                        const next = [...mPts];
                                        next[idx] = {
                                          ...pt,
                                          targetFormat: nextFmt,
                                          targetValue:
                                            nextFmt === "color"
                                              ? normalizeSmartGoalColor(pt.targetValue) || "Hijau"
                                              : sanitizeSmartGoalNumericString(pt.targetValue),
                                          polaritas: nextFmt === "numeric" ? pol : undefined,
                                        };
                                        commitMPts(next);
                                      }}
                                      title="Pilih tipe target (Angka / Warna)"
                                      className="text-[11px] font-semibold rounded-md border border-slate-200 bg-white px-1.5 py-1 text-slate-700 outline-none focus:border-[#1A284F] cursor-pointer"
                                    >
                                      <option value="numeric">Numeric</option>
                                      <option value="color">Color</option>
                                    </select>

                                    {isColor ? (
                                      <select
                                        value={normalizeSmartGoalColor(pt.targetValue) || ""}
                                        onChange={(e) => {
                                          const next = [...mPts];
                                          next[idx] = { ...pt, targetValue: e.target.value };
                                          commitMPts(next);
                                        }}
                                        className={`text-xs font-bold rounded-md border px-2 py-1 outline-none cursor-pointer ${
                                          COLOR_CHIP_CLASS[normalizeSmartGoalColor(pt.targetValue)] ??
                                          "bg-white text-gray-800 border-gray-300"
                                        }`}
                                      >
                                        <option value="" className="bg-white text-gray-500">
                                          — Pilih Warna —
                                        </option>
                                        {SMART_GOAL_COLORS.map((c) => (
                                          <option key={c} value={c} className="bg-white text-gray-900 font-semibold">
                                            {c}
                                          </option>
                                        ))}
                                      </select>
                                    ) : (
                                      <input
                                        type="text"
                                        inputMode="decimal"
                                        value={pt.targetValue}
                                        onChange={(e) => {
                                          const sanitized = sanitizeSmartGoalNumericString(e.target.value);
                                          const next = [...mPts];
                                          next[idx] = { ...pt, targetValue: sanitized };
                                          commitMPts(next);
                                        }}
                                        placeholder="100.000"
                                        className="w-24 text-xs font-semibold border border-gray-300 rounded-md px-2 py-1 outline-none focus:border-[#1A284F] bg-white text-gray-900 text-center"
                                      />
                                    )}

                                    <input
                                      value={pt.suffixText}
                                      onChange={(e) => {
                                        const next = [...mPts];
                                        next[idx] = { ...pt, suffixText: e.target.value };
                                        commitMPts(next);
                                      }}
                                      placeholder="Satuan/ket. (mis. Ton dalam 1 tahun)"
                                      className="flex-1 min-w-[120px] text-xs border border-gray-200 rounded-md px-2 py-1 outline-none focus:border-[#1A284F] bg-white text-gray-800"
                                    />

                                    {!isColor && (
                                      <div className="inline-flex items-center gap-1 shrink-0">
                                        <select
                                          value={pol}
                                          onChange={(e) => {
                                            const next = [...mPts];
                                            next[idx] = {
                                              ...pt,
                                              polaritas: e.target.value as SmartGoalPolaritas,
                                            };
                                            commitMPts(next);
                                          }}
                                          className={`text-[11px] font-bold rounded-md px-2 py-1 border outline-none cursor-pointer ${
                                            pol === "Maximize"
                                              ? "bg-sky-100 text-sky-800 border-sky-200"
                                              : "bg-amber-100 text-amber-800 border-amber-200"
                                          }`}
                                        >
                                          <option value="Maximize">Maximize</option>
                                          <option value="Minimize">Minimize</option>
                                        </select>
                                        <Tooltip>
                                          <TooltipTrigger asChild>
                                            <button
                                              type="button"
                                              className="text-sky-600 hover:text-[#1A284F] p-0.5 rounded-full"
                                              aria-label="Info Polaritas"
                                            >
                                              <Info className="w-3.5 h-3.5" />
                                            </button>
                                          </TooltipTrigger>
                                          <TooltipContent
                                            side="top"
                                            className="max-w-xs bg-[#1A284F] text-white p-3 rounded-xl shadow-lg text-[11px] leading-relaxed"
                                          >
                                            <p className="mb-1.5">
                                              <strong>Maximize</strong> = jika sama dengan atau lebih besar dari target maka Goals tercapai, jika tidak maka tidak tercapai.
                                            </p>
                                            <p>
                                              <strong>Minimize</strong> = jika sama dengan atau lebih kecil dari target maka Goals tercapai, jika tidak maka tidak tercapai.
                                            </p>
                                          </TooltipContent>
                                        </Tooltip>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                            {canCreate && (
                              <button
                                type="button"
                                onClick={() =>
                                  commitMPts([
                                    ...mPts,
                                    {
                                      id: Date.now() + Math.floor(Math.random() * 999),
                                      prefixText: "",
                                      targetFormat: "numeric",
                                      targetValue: "",
                                      suffixText: "",
                                      polaritas: "Maximize",
                                    },
                                  ])
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1A284F] hover:text-sky-700 mt-0.5 self-start"
                              >
                                <Plus className="w-3 h-3" /> Tambah Poin
                              </button>
                            )}
                          </div>
                        );
                      }

                      const structuredReadOnly = parseSmartGoalMeasurablePoints(g).filter(
                        (pt) => pt.prefixText.trim() || pt.targetValue.trim() || pt.suffixText.trim(),
                      );
                      if (structuredReadOnly.length > 0) {
                        return (
                          <div className="flex flex-col gap-1.5 text-xs text-gray-800 leading-relaxed min-h-[96px]">
                            {structuredReadOnly.map((pt, idx) => {
                              const isColor = pt.targetFormat === "color" || Boolean(normalizeSmartGoalColor(pt.targetValue));
                              const pol = pt.polaritas === "Minimize" ? "Minimize" : "Maximize";
                              return (
                                <div key={pt.id ?? idx} className="flex items-start gap-1.5 flex-wrap">
                                  <span className="font-bold text-[#1A284F] shrink-0">{idx + 1}.</span>
                                  <span>
                                    {pt.prefixText ? `${pt.prefixText}, ` : ""}
                                    <strong className="text-[#1A284F]">Target:</strong>{" "}
                                    <span
                                      className={
                                        isColor
                                          ? `inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-bold ${
                                              COLOR_CHIP_CLASS[normalizeSmartGoalColor(pt.targetValue)] ?? "bg-slate-100"
                                            }`
                                          : "inline-flex items-center px-2 py-0.5 rounded border border-slate-300 bg-white font-bold text-[#1A284F]"
                                      }
                                    >
                                      {pt.targetValue}
                                    </span>
                                    {pt.suffixText ? ` ${pt.suffixText}` : ""}{" "}
                                    {!isColor && (
                                      <span
                                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                                          pol === "Maximize"
                                            ? "bg-sky-100 text-sky-800"
                                            : "bg-amber-100 text-amber-800"
                                        }`}
                                      >
                                        {pol}
                                      </span>
                                    )}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        );
                      }
                      return (
                        <p className="text-xs text-gray-800 leading-relaxed whitespace-pre-wrap min-h-[96px]">
                          {formatSmartGoalMeasurableForDisplay(g)}
                        </p>
                      );
                    })()
                  ) : row.key === "attainable" ? (
                    (() => {
                      const pts = parseAttainablePoints(g);
                      const commitPts = (nextPts: string[]) => {
                        const cleaned = nextPts.length > 0 ? nextPts : [""];
                        const formatted = formatSmartGoalAttainableVertical(cleaned);
                        if (onSyncAttainablePlans) {
                          onSyncAttainablePlans(g.id, cleaned);
                        } else {
                          onUpdate?.(g.id, "attainable", formatted);
                        }
                      };
                      return editable && canEdit ? (
                        <div className="flex flex-col gap-1.5">
                          {pts.map((pt, idx) => (
                            <div key={idx} className="flex items-start gap-1.5">
                              <span className="mt-1.5 shrink-0 text-xs font-bold text-[#1A284F] w-4 text-right">
                                {idx + 1}.
                              </span>
                              <input
                                value={pt}
                                onChange={(e) => {
                                  const next = [...pts];
                                  next[idx] = e.target.value;
                                  commitPts(next);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    commitPts([...pts, ""]);
                                  }
                                }}
                                placeholder="Tulis poin attainable..."
                                className="flex-1 text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-[#1A284F] bg-white text-gray-800"
                              />
                              {canDelete && (
                                <button
                                  type="button"
                                  disabled={pts.length <= 1 && !pt}
                                  onClick={() => commitPts(pts.length > 1 ? pts.filter((_, i) => i !== idx) : [""])}
                                  title="Hapus poin"
                                  className="mt-1.5 text-gray-400 hover:text-red-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors shrink-0"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ))}
                          {canCreate && (
                            <button
                              type="button"
                              onClick={() => commitPts([...pts, ""])}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1A284F] hover:text-sky-700 mt-0.5 self-start"
                            >
                              <Plus className="w-3 h-3" /> Tambah Poin
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="flex flex-col gap-1 text-xs text-gray-800 leading-relaxed min-h-[96px]">
                          {pts.filter((p) => p.trim()).length > 0 ? (
                            pts
                              .filter((p) => p.trim())
                              .map((pt, idx) => (
                                <div key={idx} className="flex items-start gap-1.5">
                                  <span className="font-bold text-[#1A284F] shrink-0">{idx + 1}.</span>
                                  <span>{pt}</span>
                                </div>
                              ))
                          ) : (
                            ""
                          )}
                        </div>
                      );
                    })()
                  ) : row.key === "timely" ? (
                    (() => {
                      const parsedTimely = parseSmartGoalTimely(g, activeYear);
                      const commitTimely = (startMonth: string, endMonth: string, note: string) => {
                        let safeEnd = endMonth;
                        if (startMonth && endMonth) {
                          const sIdx = monthYearOptions.indexOf(startMonth);
                          const eIdx = monthYearOptions.indexOf(endMonth);
                          if (sIdx >= 0 && eIdx >= 0 && eIdx < sIdx) {
                            safeEnd = startMonth;
                          }
                        }
                        const formatted = formatSmartGoalTimely(startMonth, safeEnd, note);
                        if (onPatchGoal) {
                          onPatchGoal(g.id, {
                            timelyStartMonth: startMonth,
                            timelyEndMonth: safeEnd,
                            timelyNote: note,
                            timely: formatted,
                          });
                        } else {
                          onUpdate?.(g.id, "timely", formatted);
                        }
                      };

                      if (editable && canEdit) {
                        const sIdx = parsedTimely.startMonth ? monthYearOptions.indexOf(parsedTimely.startMonth) : -1;
                        return (
                          <div className="flex flex-col gap-2">
                            <div className="flex flex-wrap items-center gap-1.5 text-xs">
                              <span className="font-semibold text-gray-700 shrink-0">Waktu awal:</span>
                              <select
                                value={parsedTimely.startMonth}
                                onChange={(e) => commitTimely(e.target.value, parsedTimely.endMonth, parsedTimely.note)}
                                className="text-xs font-semibold rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-[#1A284F] outline-none focus:border-[#1A284F] cursor-pointer"
                              >
                                <option value="">— Pilih MM {activeYear} —</option>
                                {monthYearOptions.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                              <span className="font-semibold text-gray-700 shrink-0">s/d Waktu selesai:</span>
                              <select
                                value={parsedTimely.endMonth}
                                onChange={(e) => commitTimely(parsedTimely.startMonth, e.target.value, parsedTimely.note)}
                                className="text-xs font-semibold rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-[#1A284F] outline-none focus:border-[#1A284F] cursor-pointer"
                              >
                                <option value="">— Pilih MM {activeYear} —</option>
                                {monthYearOptions.map((opt, mIdx) => (
                                  <option key={opt} value={opt} disabled={sIdx >= 0 && mIdx < sIdx}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <textarea
                              rows={2}
                              value={parsedTimely.note}
                              onChange={(e) => commitTimely(parsedTimely.startMonth, parsedTimely.endMonth, e.target.value)}
                              placeholder="Keterangan tambahan (mis. akan menyelesaikan goals saya tsb.)"
                              className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-[#1A284F] bg-white text-gray-800 resize-none"
                            />
                          </div>
                        );
                      }

                      return (
                        <p className="text-xs text-gray-800 leading-relaxed whitespace-pre-wrap min-h-[72px]">
                          {g.timely || ""}
                        </p>
                      );
                    })()
                  ) : row.key === "bukti" ? (
                    (() => {
                      const bPts = getEditableBuktiPoints(g);
                      const commitBukti = (nextPts: string[]) => {
                        const cleaned = nextPts.length > 0 ? nextPts : [""];
                        const formatted = formatSmartGoalBuktiVertical(cleaned);
                        if (onPatchGoal) {
                          onPatchGoal(g.id, { buktiPoints: cleaned, bukti: formatted });
                        } else {
                          onUpdate?.(g.id, "bukti", formatted);
                        }
                      };
                      return editable && canEdit ? (
                        <div className="flex flex-col gap-1.5">
                          {bPts.map((pt, idx) => (
                            <div key={idx} className="flex items-start gap-1.5">
                              <span className="mt-1.5 shrink-0 text-xs font-bold text-[#1A284F] w-4 text-right">
                                {idx + 1}.
                              </span>
                              <input
                                value={pt}
                                onChange={(e) => {
                                  const next = [...bPts];
                                  next[idx] = e.target.value;
                                  commitBukti(next);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    commitBukti([...bPts, ""]);
                                  }
                                }}
                                placeholder="Tulis poin bukti..."
                                className="flex-1 text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-[#1A284F] bg-white text-gray-800"
                              />
                              {canDelete && (
                                <button
                                  type="button"
                                  disabled={bPts.length <= 1 && !pt}
                                  onClick={() => commitBukti(bPts.length > 1 ? bPts.filter((_, i) => i !== idx) : [""])}
                                  title="Hapus poin bukti"
                                  className="mt-1.5 text-gray-400 hover:text-red-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors shrink-0"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ))}
                          {canCreate && (
                            <button
                              type="button"
                              onClick={() => commitBukti([...bPts, ""])}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1A284F] hover:text-sky-700 mt-0.5 self-start"
                            >
                              <Plus className="w-3 h-3" /> Tambah Poin
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="flex flex-col gap-1 text-xs text-gray-800 leading-relaxed min-h-[72px]">
                          {parseSmartGoalBuktiPoints(g).length > 0 ? (
                            parseSmartGoalBuktiPoints(g).map((pt, idx) => (
                              <div key={idx} className="flex items-start gap-1.5">
                                <span className="font-bold text-[#1A284F] shrink-0">{idx + 1}.</span>
                                <span>{pt}</span>
                              </div>
                            ))
                          ) : (
                            <span>{g.bukti || ""}</span>
                          )}
                        </div>
                      );
                    })()
                  ) : row.key === "target" ? (
                    <div className="flex flex-col gap-1 min-h-[56px]">
                      <p className="text-xs font-semibold text-[#1A284F] leading-relaxed whitespace-pre-wrap">
                        {g.target || <span className="text-gray-400 font-normal italic">Otomatis terisi dari Target pada Measurable</span>}
                      </p>
                    </div>
                  ) : editable && canEdit ? (
                    <textarea
                      value={g[row.key] as string}
                      onChange={(e) => onUpdate?.(g.id, row.key, e.target.value)}
                      placeholder=""
                      rows={4}
                      className="w-full h-full text-xs text-gray-800 bg-transparent outline-none resize-none placeholder-gray-300 min-h-[96px]"
                    />
                  ) : (
                    <p className="text-xs text-gray-800 leading-relaxed whitespace-pre-wrap min-h-[96px]">
                      {(g[row.key] as string) || ""}
                    </p>
                  )}
                </td>
              ))}

              {editable && canCreate && <td className={`border-2 border-black ${row.key === "target" ? "bg-blue-50/60" : "bg-white"}`} />}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Action Plans Section ─────────────────────────────────────────────────────

function ActionPlansSection({
  goals,
  editable,
  canCreate = true,
  canEdit = true,
  onUpdatePlan,
}: {
  goals: SmartGoal[];
  editable: boolean;
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  onUpdatePlan?: (goalId: number, planId: number, val: string) => void;
  onAddPlan?: (goalId: number) => void;
  onRemovePlan?: (goalId: number, planId: number) => void;
}) {
  void canCreate;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <div className="w-1 h-5 bg-[#1A284F] rounded-full" />
        <h3 className="text-sm font-bold text-[#1A284F] uppercase tracking-wide">SUMMARY Action Plans | Attainable</h3>
        <span className="text-xs text-gray-500 font-normal normal-case tracking-normal">— Rencana dan tindakan untuk mencapai Goal sebagai bahan evaluasi atasan</span>
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${goals.length}, 1fr)` }}>
        {goals.map((goal) => (
          <div key={goal.id} className="border-2 border-[#1A284F] rounded-xl overflow-hidden">
            <div className="bg-[#1A284F] text-white text-sm font-bold px-4 py-2.5">{goal.label}</div>
            <div className="p-4 bg-white flex flex-col gap-2">
              {editable && (
                <p className="text-xs text-blue-600 italic mb-1">
                  Rencana konkret Anda untuk mencapai {goal.label}
                </p>
              )}
              {goal.actionPlans.length === 0 && !editable && (
                <p className="text-xs text-gray-400 italic py-2">Belum ada action plan.</p>
              )}
              {goal.actionPlans.map((ap, idx) => (
                <div key={ap.id} className="flex items-start gap-2">
                  <span className="mt-1 shrink-0 w-5 h-5 rounded-full bg-[#1A284F]/10 text-[#1A284F] text-[10px] font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  {editable && canEdit ? (
                    <input
                      value={ap.description}
                      onChange={(e) => onUpdatePlan?.(goal.id, ap.id, e.target.value)}
                      placeholder="Tuliskan rencana tindakan..."
                      className="flex-1 text-xs border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-[#1A284F] bg-white text-gray-800"
                    />
                  ) : (
                    <p className="flex-1 text-xs text-gray-700 leading-relaxed py-1">{ap.description || "—"}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Input View ───────────────────────────────────────────────────────────────

function InputView({
  goals,
  setGoals,
  minGoals = 3,
  onPreview,
  onSubmit,
  onExport,
  onImport,
  canCreate = true,
  canEdit = true,
  canDelete = true,
  canSubmit = true,
}: {
  goals: SmartGoal[];
  setGoals: (updater: SmartGoal[] | ((prev: SmartGoal[]) => SmartGoal[])) => void;
  minGoals?: number;
  onPreview: () => void;
  onSubmit: () => void;
  onExport: () => void;
  onImport: (file: File) => Promise<void>;
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  canSubmit?: boolean;
}) {
  const [showMinModal, setShowMinModal] = useState(false);

  const update = (id: number, key: RowKey, val: string) =>
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, [key]: val } : g)));

  const patchGoal = (id: number, patch: Partial<SmartGoal>) =>
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, ...patch } : g)));

  const add = () =>
    setGoals((prev) => [...prev, newGoal(prev.length + 1)]);

  const remove = (id: number) => {
    if (goals.length <= minGoals) {
      setShowMinModal(true);
      return;
    }
    setGoals((prev) => {
      const filtered = prev.filter((g) => g.id !== id);
      return filtered.map((g, i) => ({ ...g, label: `Goals ${i + 1}` }));
    });
  };

  const syncAttainablePlans = (id: number, points: string[]) => {
    const formatted = formatSmartGoalAttainableVertical(points);
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const nextPlans = points.map((desc, idx) => ({
          id: g.actionPlans[idx]?.id ?? Date.now() + idx,
          description: desc,
        }));
        return { ...g, attainable: formatted, actionPlans: nextPlans };
      }),
    );
  };

  const addPlan = (goalId: number) =>
    setGoals((prev) => prev.map((g) =>
      g.id === goalId
        ? { ...g, actionPlans: [...g.actionPlans, { id: _apId++, description: "" }] }
        : g
    ));

  const updatePlan = (goalId: number, planId: number, val: string) =>
    setGoals((prev) => prev.map((g) =>
      g.id === goalId
        ? { ...g, actionPlans: g.actionPlans.map((ap) => ap.id === planId ? { ...ap, description: val } : ap) }
        : g
    ));

  const removePlan = (goalId: number, planId: number) =>
    setGoals((prev) => prev.map((g) =>
      g.id === goalId
        ? { ...g, actionPlans: g.actionPlans.filter((ap) => ap.id !== planId) }
        : g
    ));

  // Alasan tombol Preview belum aktif (ditampilkan via tooltip saat hover / klik)
  const activeYearForInfo = getActiveAppraisalYear();
  const previewMissing: string[] = (() => {
    const out: string[] = [];
    if (goals.length < minGoals) out.push(`Minimal ${minGoals} SMART Goals (saat ini ${goals.length}).`);
    goals.forEach((g, gi) => {
      const name = g.label || `Goals ${gi + 1}`;
      if (!String(g.specific ?? "").trim()) out.push(`${name}: Specific belum diisi`);

      const mPts =
        Array.isArray(g.measurablePoints) && g.measurablePoints.length > 0
          ? g.measurablePoints
          : parseSmartGoalMeasurablePoints(g);
      if (mPts.length > 0) {
        if (mPts.some((pt) => !String(pt.prefixText ?? "").trim() || !String(pt.targetValue ?? "").trim())) {
          out.push(`${name}: Uraian & Target pada setiap poin Measurable wajib diisi`);
        }
      } else if (!String(g.measurable ?? "").trim() || !String(g.target ?? "").trim()) {
        out.push(`${name}: Measurable & Target belum diisi`);
      }

      if (g.actionPlans.length < 1) out.push(`${name}: minimal 1 Action Plan`);
      else if (g.actionPlans.some((ap) => ap.description.trim() === "")) out.push(`${name}: deskripsi Attainable belum diisi`);

      if (!String(g.relevant ?? "").trim()) out.push(`${name}: Relevant belum diisi`);

      const timelyInfo = parseSmartGoalTimely(g, activeYearForInfo);
      if (!timelyInfo.startMonth || !timelyInfo.endMonth) {
        if (!String(g.timely ?? "").trim() || g.timelyStartMonth !== undefined || g.timelyEndMonth !== undefined) {
          out.push(`${name}: Waktu awal & Waktu selesai (MM ${activeYearForInfo}) pada Timely wajib dipilih`);
        }
      }

      const bPts =
        Array.isArray(g.buktiPoints) && g.buktiPoints.length > 0
          ? g.buktiPoints
          : parseSmartGoalBuktiPoints(g);
      if (bPts.length < 1 || bPts.some((bp) => !String(bp ?? "").trim())) {
        out.push(`${name}: minimal 1 poin Bukti wajib diisi lengkap`);
      }
    });
    return out;
  })();
  const allFilled = goals.length >= minGoals && previewMissing.length === 0;
  const [submitTipOpen, setSubmitTipOpen] = useState(false);
  const minGoalsWord = MIN_GOALS_WORD_ID[minGoals] ?? String(minGoals);

  return (
    <div className="flex flex-col gap-6">
      {/* Minimum goals info tag */}
      <div className="flex items-center gap-2.5 bg-blue-50 border border-blue-200 rounded-xl px-4 py-2.5">
        <Info className="w-4 h-4 shrink-0 text-blue-500" />
        <p className="text-sm text-blue-700">
          Minimal SMART Goals tahun{" "}
          <strong>{activeYearForInfo}</strong> adalah{" "}
          <strong>{minGoalsWord} ({minGoals})</strong>
        </p>
      </div>

      <div className="flex justify-end">
        <ExportImportButton onExport={onExport} onImport={canCreate || canEdit ? onImport : undefined} size="sm" />
      </div>

      <SmartTable
        goals={goals}
        editable={true}
        canCreate={canCreate}
        canEdit={canEdit || canCreate}
        canDelete={canDelete}
        onUpdate={update}
        onPatchGoal={patchGoal}
        onAdd={add}
        onRemove={remove}
        onSyncAttainablePlans={syncAttainablePlans}
      />

      <div className="flex items-center justify-end gap-3 pt-2 flex-wrap">
        <button
          type="button"
          onClick={onPreview}
          disabled={goals.length === 0}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold border border-gray-200 bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <Eye className="w-4 h-4" />
          Preview
        </button>
        {canSubmit && (
          <Tooltip open={!allFilled && submitTipOpen} onOpenChange={setSubmitTipOpen}>
            <TooltipTrigger asChild>
              <span
                tabIndex={0}
                className="inline-flex"
                onMouseEnter={() => { if (!allFilled) setSubmitTipOpen(true); }}
                onMouseLeave={() => setSubmitTipOpen(false)}
                onClick={() => { if (!allFilled) setSubmitTipOpen((o) => !o); }}
              >
                <button
                  type="button"
                  onClick={onSubmit}
                  disabled={!allFilled}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold bg-[#1A284F] text-white hover:bg-[#131d3b] disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none transition-colors"
                >
                  <Send className="w-4 h-4" />
                  Submit for Approval
                </button>
              </span>
            </TooltipTrigger>
            {!allFilled && (
              <TooltipContent side="top" align="end" className="max-w-sm bg-[#1A284F] text-white p-3 rounded-xl shadow-lg">
                <p className="font-bold text-xs mb-1">Submit belum aktif — lengkapi data berikut ({previewMissing.length}):</p>
                <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-white/90 max-h-48 overflow-y-auto">
                  {previewMissing.slice(0, 8).map((m, i) => <li key={i}>{m}</li>)}
                  {previewMissing.length > 8 && <li>...dan {previewMissing.length - 8} lainnya.</li>}
                </ul>
              </TooltipContent>
            )}
          </Tooltip>
        )}
      </div>

      {showMinModal && <MinGoalsModal minGoals={minGoals} onClose={() => setShowMinModal(false)} />}
    </div>
  );
}

// ─── Preview View ─────────────────────────────────────────────────────────────

function PreviewView({
  goals,
  minGoals = 3,
  onBack,
  onSubmit,
  canSubmit = true,
}: {
  goals: SmartGoal[];
  minGoals?: number;
  onBack: () => void;
  onSubmit: () => void;
  canSubmit?: boolean;
}) {
  const allFilled =
    goals.length >= minGoals &&
    goals.every(
      (g) =>
        g.specific &&
        g.measurable &&
        g.attainable &&
        g.relevant &&
        g.timely &&
        g.bukti &&
        g.target &&
        g.actionPlans.length >= 1 &&
        g.actionPlans.every((ap) => ap.description.trim() !== ""),
    );
  return (
    <div className="flex flex-col gap-6">
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-700 font-medium flex items-center gap-2">
        <Eye className="w-4 h-4 shrink-0" />
        Preview — please review all data carefully before submitting.
      </div>
      <SmartTable goals={goals} editable={false} />
      <div className="flex justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
        >
          <Edit3 className="w-4 h-4" />
          Back to Edit
        </button>
        {canSubmit && (
          <button
            type="button"
            onClick={onSubmit}
            disabled={!allFilled}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold bg-[#1A284F] text-white hover:bg-[#131d3b] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-4 h-4" />
            Submit for Approval
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Results View ─────────────────────────────────────────────────────────────

function ResultsView({
  goals,
  statusLabel,
  statusTone,
  wfRecord,
  onExport,
}: {
  goals: SmartGoal[];
  statusLabel: string;
  statusTone: "validated" | "in_progress" | "revision" | "submitted";
  wfRecord?: WorkflowRecord;
  onExport?: () => void;
}) {
  void wfRecord;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h3 className="text-sm font-bold text-[#1A284F]">SMART Goals — 2026 Performance Appraisal</h3>
        {onExport && <ExportImportButton onExport={onExport} size="sm" />}
      </div>

      <SmartTable goals={goals} editable={false} />
    </div>
  );
}

// ─── Min Goals Modal ──────────────────────────────────────────────────────────

function MinGoalsModal({ minGoals = 3, onClose }: { minGoals?: number; onClose: () => void }) {
  const minWord = MIN_GOALS_WORD_ID[minGoals] ?? String(minGoals);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full mx-4 text-center">
        <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-7 h-7 text-amber-500" />
        </div>
        <h3 className="font-bold text-gray-900 text-lg mb-1">Tidak Dapat Dihapus</h3>
        <p className="text-gray-500 text-sm mb-6">
          Minimal SMART Goals adalah{" "}
          <strong className="text-[#1A284F]">{minGoals} ({minWord})</strong>.
          <br />Anda tidak dapat menghapus goals ini.
        </p>
        <button
          onClick={onClose}
          className="px-8 py-2.5 rounded-full bg-[#1A284F] text-white text-sm font-semibold hover:bg-[#131d3b] transition-colors"
        >
          Mengerti
        </button>
      </div>
    </div>
  );
}

// ─── Confirm Modal ────────────────────────────────────────────────────────────

function ConfirmModal({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full mx-4 text-center">
        <div className="w-14 h-14 rounded-full bg-[#1A284F]/10 flex items-center justify-center mx-auto mb-4">
          <Send className="w-6 h-6 text-[#1A284F]" />
        </div>
        <h3 className="font-bold text-gray-900 text-lg mb-1">Action Confirmation</h3>
        <p className="text-gray-500 text-sm mb-6">Are you sure you want to submit your SMART Goals for approval?</p>
        <div className="flex gap-3 justify-center">
          <button onClick={onCancel} className="px-6 py-2 rounded-full border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm} className="px-6 py-2 rounded-full bg-[#1A284F] text-white text-sm font-semibold hover:bg-[#131d3b] transition-colors">
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Success Modal ────────────────────────────────────────────────────────────

function SuccessModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full mx-4 text-center">
        <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-7 h-7 text-green-600" />
        </div>
        <h3 className="font-bold text-gray-900 text-lg mb-2">Submitted Successfully</h3>
        <p className="text-gray-500 text-sm mb-6">Your SMART Goals have been successfully submitted for approval.</p>
        <button onClick={onClose} className="px-8 py-2 rounded-full bg-[#1A284F] text-white text-sm font-semibold hover:bg-[#131d3b] transition-colors">
          Done
        </button>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

type TabDef = { id: View; label: string; icon: React.ElementType };

const ALL_TABS: TabDef[] = [
  { id: "input", label: "Input Form", icon: Edit3 },
  { id: "results", label: "Results", icon: FileText },
];

function SMARTGoalsWorkspace({
  ownerUser,
  delegationAccess,
  actorName,
}: {
  ownerUser: ManagedUser;
  delegationAccess?: DelegationAccess;
  actorName: string;
}) {
  const canCreate = !delegationAccess || Boolean(delegationAccess.create);
  const canEdit = !delegationAccess || Boolean(delegationAccess.edit);
  const canDelete = !delegationAccess || Boolean(delegationAccess.delete);
  const isViewOnly = Boolean(delegationAccess && !canCreate && !canEdit && !canDelete);
  const [, setModuleCfgTick] = useState(0);
  const minGoals = getMinimumSmartGoalsForCompanyUnit(ownerUser.company, getActiveAppraisalYear());

  const readUserGoalsState = (minGoalsTarget = minGoals) => {
    const normId = normalizeEmployeeId(ownerUser.employeeId);
    const saved = loadSubmittedGoals(ownerUser.employeeId);
    const normalizedSaved = saved
      ? saved.map((g, gi) => ({
          ...g,
          id: g.id ?? Date.now() + gi * 1000,
          actionPlans: Array.isArray(g.actionPlans)
            ? g.actionPlans.map((ap, ai) => ({ ...ap, id: ap.id ?? Date.now() + gi * 1000 + ai }))
            : [],
        }))
      : null;
    if (normalizedSaved) {
      const seenGoalIds = new Set<number>();
      normalizedSaved.forEach((g, gi) => {
        if (seenGoalIds.has(g.id)) {
          g.id = Date.now() + gi * 10000 + Math.floor(Math.random() * 999);
        }
        seenGoalIds.add(g.id);
      });
    }
    const wfRec = loadWorkflowRecords().find(
      (r) =>
        r.year === "2026" &&
        r.module === "SMART Goals" &&
        r.phase === "setting" &&
        (r.employeeId === normId || r.employeeId.toLowerCase() === ownerUser.employeeId.toLowerCase()),
    );
    const disp = wfRec ? deriveFourStepDisplayStatus(wfRec, ownerUser) : "Unsubmitted";
    const isRev = disp === "Revision";
    const isVal = disp === "Validated";

    let statusLabel = "Draft";
    let statusTone: "validated" | "in_progress" | "revision" | "submitted" = "submitted";
    if (isRev) {
      statusLabel = "Revision";
      statusTone = "revision";
    } else if (isVal) {
      statusLabel = "Validated";
      statusTone = "validated";
    } else if (disp === "Pending-Validate") {
      statusLabel = "Pending-Validate (HR ICF)";
      statusTone = "in_progress";
    } else if (disp === "Pending-Approver 2") {
      statusLabel = "Pending-Approver 2";
      statusTone = "in_progress";
    } else if (disp === "Pending-Approver 1") {
      statusLabel = "Pending-Approver 1";
      statusTone = "in_progress";
    } else if (disp === "Pending-Check" || wfRec) {
      statusLabel = "Submitted · Pending Check HR Unit";
      statusTone = "submitted";
    }

    const lockedSubmitted = Boolean(wfRec && !isRev);
    const hasSaved = Boolean(normalizedSaved && normalizedSaved.length > 0);
    // Isolasi ketat per user: hanya memuat SMART Goals milik user ini; bila belum ada & mode input aktif, siapkan kolom kosong sesuai jumlah minimal SMART Goals unit usaha (tanpa dummy teks)
    const initialGoals = hasSaved
      ? !lockedSubmitted && !isViewOnly
        ? alignDraftGoalsToMinCount(normalizedSaved!, minGoalsTarget, true)
        : normalizedSaved!
      : !lockedSubmitted && !isViewOnly
        ? Array.from({ length: minGoalsTarget }, (_, idx) => newGoal(idx + 1))
        : [];
    return {
      initialGoals,
      hasSaved,
      lockedSubmitted,
      isRev,
      statusLabel,
      statusTone,
      wfRec,
    };
  };

  const init = readUserGoalsState();
  const [view, setView] = useState<View>(() => (init.lockedSubmitted || isViewOnly ? "results" : "input"));
  const [goals, setGoalsState] = useState<SmartGoal[]>(() => init.initialGoals);
  const [resultGoals, setResultGoals] = useState<SmartGoal[]>(() => (init.hasSaved ? init.initialGoals : []));
  const [submitted, setSubmitted] = useState<boolean>(() => init.lockedSubmitted);
  const [statusLabel, setStatusLabel] = useState<string>(() => init.statusLabel);
  const [statusTone, setStatusTone] = useState<"validated" | "in_progress" | "revision" | "submitted">(() => init.statusTone);
  const [wfRecState, setWfRecState] = useState<WorkflowRecord | undefined>(() => init.wfRec);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [draftDirtyInSession, setDraftDirtyInSession] = useState(false);

  const pinnedOwnerRef = useRef<ManagedUser>(ownerUser);
  const latestGoalsRef = useRef<SmartGoal[]>(goals);
  const submittedRef = useRef<boolean>(submitted);
  const dirtyRef = useRef<boolean>(draftDirtyInSession);
  useEffect(() => {
    pinnedOwnerRef.current = ownerUser;
  }, [ownerUser]);
  useEffect(() => {
    latestGoalsRef.current = goals;
  }, [goals]);
  useEffect(() => {
    submittedRef.current = submitted;
  }, [submitted]);
  useEffect(() => {
    dirtyRef.current = draftDirtyInSession;
  }, [draftDirtyInSession]);

  const hasAnyGoalContent = (list: SmartGoal[]): boolean =>
    list.some(
      (g) =>
        Boolean(g.specific?.trim()) ||
        Boolean(g.measurable?.trim()) ||
        Boolean(g.attainable?.trim()) ||
        Boolean(g.relevant?.trim()) ||
        Boolean(g.timely?.trim()) ||
        Boolean(g.bukti?.trim()) ||
        Boolean(g.target?.trim()) ||
        g.actionPlans.some((ap) => Boolean(ap.description?.trim())),
    );

  // Setiap Create / Edit / Delete langsung disimpan ke database Supabase (pa_smart_goals + pa_kv_state)
  const updateGoalsAndPersist = (updater: SmartGoal[] | ((prev: SmartGoal[]) => SmartGoal[])) => {
    setDraftDirtyInSession(true);
    setGoalsState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      setResultGoals(next);
      saveSubmittedGoals(next, {
        submitWorkflow: false,
        employeeId: pinnedOwnerRef.current.employeeId,
        ownerName: pinnedOwnerRef.current.name,
      });
      return next;
    });
  };

  const shouldBlockDraftLeave =
    !submitted && !isViewOnly && draftDirtyInSession && hasAnyGoalContent(goals);
  const sgDraftBlocker = useBlocker(shouldBlockDraftLeave);

  // Pastikan saat keluar halaman / tutup tab sebelum submit, Draft tersimpan ke Supabase khusus untuk user pemilik
  useEffect(() => {
    if (sgDraftBlocker.state === "blocked" && !submittedRef.current && hasAnyGoalContent(latestGoalsRef.current)) {
      saveSubmittedGoals(latestGoalsRef.current, {
        submitWorkflow: false,
        employeeId: pinnedOwnerRef.current.employeeId,
        ownerName: pinnedOwnerRef.current.name,
      });
    }
  }, [sgDraftBlocker.state]);

  useEffect(() => {
    const flushDraft = () => {
      if (!submittedRef.current && dirtyRef.current && hasAnyGoalContent(latestGoalsRef.current)) {
        saveSubmittedGoals(latestGoalsRef.current, {
          submitWorkflow: false,
          employeeId: pinnedOwnerRef.current.employeeId,
          ownerName: pinnedOwnerRef.current.name,
        });
      }
    };
    window.addEventListener("beforeunload", flushDraft);
    return () => {
      window.removeEventListener("beforeunload", flushDraft);
      flushDraft();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const activeYr = getActiveAppraisalYear();
    void refreshKvKeysFromBackend([`pa_module_activation_by_group_${activeYr}`, `pa_module_activation_${activeYr}`]).then(() => {
      if (cancelled) return;
      setModuleCfgTick((t) => t + 1);
      if (!submittedRef.current && !isViewOnly) {
        const latestMin = getMinimumSmartGoalsForCompanyUnit(ownerUser.company, activeYr);
        setGoalsState((prev) => alignDraftGoalsToMinCount(prev, latestMin, !dirtyRef.current));
      }
    });
    if (!loadSubmittedGoals(ownerUser.employeeId)) {
      void fetchEmployeeSmartGoalsLive<SmartGoal>(ownerUser.employeeId).then((remote) => {
        if (!cancelled && remote && remote.goals.length > 0) {
          const latestMin = getMinimumSmartGoalsForCompanyUnit(ownerUser.company, getActiveAppraisalYear());
          const refreshed = readUserGoalsState(latestMin);
          setGoalsState(refreshed.initialGoals);
          setResultGoals(refreshed.hasSaved ? refreshed.initialGoals : []);
          setSubmitted(refreshed.lockedSubmitted);
          setStatusLabel(refreshed.statusLabel);
          setStatusTone(refreshed.statusTone);
          setWfRecState(refreshed.wfRec);
        }
      });
    }
    const sync = () => {
      if (cancelled) return;
      setModuleCfgTick((t) => t + 1);
      const latestMin = getMinimumSmartGoalsForCompanyUnit(ownerUser.company, getActiveAppraisalYear());
      if (dirtyRef.current) {
        if (!submittedRef.current && !isViewOnly) {
          setGoalsState((prev) => alignDraftGoalsToMinCount(prev, latestMin, false));
        }
        return;
      }
      const next = readUserGoalsState(latestMin);
      setGoalsState(next.initialGoals);
      setResultGoals(next.hasSaved ? next.initialGoals : []);
      setSubmitted(next.lockedSubmitted);
      setStatusLabel(next.statusLabel);
      setStatusTone(next.statusTone);
      setWfRecState(next.wfRec);
      if (next.lockedSubmitted || isViewOnly) {
        setView("results");
      }
    };
    window.addEventListener("pa-auth-updated", sync);
    window.addEventListener("appraisal-updated", sync);
    window.addEventListener("pa-module-activation-updated", sync);
    window.addEventListener("pa-db-hydrated", sync);
    window.addEventListener("storage", sync);
    return () => {
      cancelled = true;
      window.removeEventListener("pa-auth-updated", sync);
      window.removeEventListener("appraisal-updated", sync);
      window.removeEventListener("pa-module-activation-updated", sync);
      window.removeEventListener("pa-db-hydrated", sync);
      window.removeEventListener("storage", sync);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ownerUser.employeeId, isViewOnly]);

  const handleExport = () => {
    const sourceList = submitted || isViewOnly ? resultGoals : goals;
    const exportGoals: SmartGoal[] =
      sourceList.length > 0
        ? sourceList
        : Array.from({ length: minGoals }, (_, idx) => idx + 1).map((n) => ({
            id: n,
            label: `Goals ${n}`,
            specific: "",
            measurable: "",
            attainable: "",
            relevant: "",
            timely: "",
            bukti: "",
            target: "",
            actionPlans: [{ id: n * 100 + 1, description: "" }],
          }));

    const colWidths = [32, ...exportGoals.map(() => 38)];
    const rowsOut: StyledExcelCell[][] = [];
    const merges: StyledExcelMerge[] = [];
    const rowHeights: Record<number, number> = { 0: 30 };
    const TABLE_BORDER_HEX = "1E293B";

    // Header utama persis tabel SMART Goals di layar: SMART Goals | Goals 1 | Goals 2 | ...
    rowsOut.push([
      { value: "SMART Goals", style: { bg: EXCEL_THEME.headerNavyBg, fg: EXCEL_THEME.white, bold: true, align: "center", vAlign: "center", borderColor: TABLE_BORDER_HEX } },
      ...exportGoals.map((g, gi): StyledExcelCell => ({
        value: g.label || `Goals ${gi + 1}`,
        style: { bg: EXCEL_THEME.headerNavyBg, fg: EXCEL_THEME.white, bold: true, align: "center", vAlign: "center", borderColor: TABLE_BORDER_HEX },
      })),
    ]);

    // Baris kriteria S, M, A, R, T dan Bukti, dengan target di dalam Measurable.
    ROWS.forEach((rowDef) => {
      const isTargetRow = rowDef.key === "target";
      const labelBg = isTargetRow ? "EFF6FF" : "FFFFFF";
      const cellBg = isTargetRow ? "EFF6FF" : "FFFFFF";
      const rIdx = rowsOut.length;
      let maxLineCount = 3;
      const goalCells = exportGoals.map((g): StyledExcelCell => {
        const cellVal =
          rowDef.key === "measurable"
            ? (() => {
                const mPts = parseSmartGoalMeasurablePoints(g);
                return mPts.length > 0 ? formatSmartGoalMeasurableVertical(mPts) : formatSmartGoalMeasurableForDisplay(g);
              })()
            : rowDef.key === "attainable"
            ? formatSmartGoalAttainableVertical(parseSmartGoalAttainablePoints(g))
            : rowDef.key === "timely"
            ? (() => {
                const t = parseSmartGoalTimely(g, getActiveAppraisalYear());
                return t.isStructured
                  ? formatSmartGoalTimely(t.startMonth, t.endMonth, t.note)
                  : String(g.timely ?? "");
              })()
            : rowDef.key === "bukti"
            ? (() => {
                const bPts = parseSmartGoalBuktiPoints(g);
                return bPts.length > 0 ? formatSmartGoalBuktiVertical(bPts) : String(g.bukti ?? "");
              })()
            : rowDef.key === "target"
            ? (() => {
                const mPts = parseSmartGoalMeasurablePoints(g);
                return formatSmartGoalTargetSummaryFromPoints(mPts) || String(g.target ?? "");
              })()
            : String(g[rowDef.key] ?? "");
        const lineCount = Math.max(1, cellVal.split("\n").length, Math.ceil(cellVal.length / 42));
        if (lineCount > maxLineCount) maxLineCount = lineCount;
        return {
          value: cellVal,
          style: {
            bg: cellBg,
            fg: EXCEL_THEME.textDark,
            align: "left",
            vAlign: "top",
            wrap: true,
            borderColor: TABLE_BORDER_HEX,
          },
        };
      });
      rowsOut.push([
        {
          value: `${rowDef.title}\n${rowDef.desc}`,
          style: {
            bg: labelBg,
            fg: "111827",
            bold: true,
            align: "left",
            vAlign: "top",
            wrap: true,
            borderColor: TABLE_BORDER_HEX,
          },
        },
        ...goalCells,
      ]);
      rowHeights[rIdx] = Math.min(180, Math.max(54, maxLineCount * 16 + 14));
    });

    // Catatan panduan format penulisan poin bernomor di bawah tabel (diabaikan otomatis saat Upload)
    const spacerIdx = rowsOut.length;
    rowsOut.push([{ value: "" }]);
    rowHeights[spacerIdx] = 12;
    const activeYr = getActiveAppraisalYear();
    const noteLines = [
      "Catatan Format Pengisian Excel SMART Goals:",
      `1. Measurable: Tulis poin bernomor dengan format "1. <uraian>, Target: <angka atau warna> <satuan/keterangan> [Maximize/Minimize]" (Warna valid: Emas, Biru, Hijau, Merah, Kuning, Hitam). Contoh: "1. Meningkatkan produksi, Target: 100.000 Ton dalam 1 tahun [Maximize]".`,
      `2. Attainable & Bukti: Tulis poin bernomor ke bawah ("1. ...", "2. ...", dst.).`,
      `3. Timely: Gunakan format "Waktu awal: Januari ${activeYr} s/d Waktu selesai: Desember ${activeYr} <keterangan tambahan>".`,
    ];
    noteLines.forEach((ln, nIdx) => {
      const rI = rowsOut.length;
      rowsOut.push(
        Array.from({ length: exportGoals.length + 1 }, (_, ci) => ({
          value: ci === 0 ? ln : "",
          style: {
            bg: nIdx === 0 ? "FEF3C7" : "FFFBEB",
            fg: "92400E",
            bold: nIdx === 0,
            align: "left" as const,
            vAlign: "center" as const,
            wrap: true,
            borderColor: "FDE68A",
          },
        })),
      );
      merges.push({ sRow: rI, sCol: 0, eRow: rI, eCol: exportGoals.length });
      rowHeights[rI] = nIdx === 0 ? 22 : 28;
    });

    exportStyledXLSX(`SMART_Goals_2026_${ownerUser.employeeId}.xlsx`, {
      sheetName: "SMART Goals",
      colWidths,
      rowHeights,
      rows: rowsOut,
      merges,
    });
  };

  const handleImport = async (file: File) => {
    try {
      const buf = await file.arrayBuffer();
      const matrix = parseXLSXMatrix(buf);
      if (matrix.length === 0) return;

      // Mode 1: Format Matriks (kolom 0 = "SMART Goals", kolom 1..N = "Goals 1", "Goals 2", dst.)
      const matrixHdrIdx = matrix.findIndex((r) => /^smart\s*goals$/i.test(String(r[0] ?? "").trim()));
      if (matrixHdrIdx >= 0) {
        const hdr = matrix[matrixHdrIdx];
        const goalLabels = hdr.slice(1).map((c, idx) => String(c ?? "").trim() || `Goals ${idx + 1}`);
        if (goalLabels.length === 0) return;

        const imported: SmartGoal[] = goalLabels.map((lbl, idx) => ({
          id: Date.now() + idx,
          label: lbl,
          specific: "",
          measurable: "",
          attainable: "",
          relevant: "",
          timely: "",
          bukti: "",
          target: "",
          actionPlans: [],
        }));

        let inActionPlans = false;
        for (let ri = matrixHdrIdx + 1; ri < matrix.length; ri++) {
          const r = matrix[ri];
          const col0 = String(r[0] ?? "").trim();
          if (!col0 && r.slice(1).every((c) => !String(c ?? "").trim())) continue;
          if (/^catatan\s*format\s*pengisian/i.test(col0) || /^\d+\.\s*(measurable|attainable|timely)\s*:/i.test(col0)) {
            continue;
          }
          if (/^action\s*plans?$/i.test(col0)) {
            inActionPlans = true;
            continue;
          }
          if (!inActionPlans) {
            const keyLower = col0.split("\n")[0].toLowerCase();
            let fieldKey: keyof SmartGoal | null = null;
            if (keyLower.includes("specific")) fieldKey = "specific";
            else if (keyLower.includes("measurable")) fieldKey = "measurable";
            else if (keyLower.includes("attainable")) fieldKey = "attainable";
            else if (keyLower.includes("relevant")) fieldKey = "relevant";
            else if (keyLower.includes("time-bound") || keyLower.includes("timely")) fieldKey = "timely";
            else if (keyLower.includes("target")) fieldKey = "target";
            else if (keyLower.includes("bukti")) fieldKey = "bukti";

            if (fieldKey) {
              imported.forEach((gObj, gi) => {
                const rawCell = String(r[gi + 1] ?? "").trim();
                if (fieldKey === "measurable") {
                  const legacy = splitSmartGoalLegacyMeasurable(rawCell);
                  if (legacy.target !== undefined) {
                    gObj.measurable = legacy.measurable;
                    gObj.target = legacy.target;
                    return;
                  }
                  const mPts = parseSmartGoalMeasurablePoints({ id: gObj.id, measurable: rawCell });
                  if (mPts.length > 0) {
                    gObj.measurablePoints = mPts;
                    gObj.measurable = formatSmartGoalMeasurableVertical(mPts);
                    gObj.target = formatSmartGoalTargetSummaryFromPoints(mPts) || gObj.target;
                  } else {
                    gObj.measurable = rawCell;
                  }
                } else if (fieldKey === "attainable") {
                  const pts = parseSmartGoalAttainablePoints({ attainable: rawCell });
                  gObj.attainable = formatSmartGoalAttainableVertical(pts);
                  if (pts.length > 0 && gObj.actionPlans.length === 0) {
                    gObj.actionPlans = pts.map((description, pIdx) => ({
                      id: Date.now() + gi * 100 + pIdx + 1,
                      description,
                    }));
                  }
                } else if (fieldKey === "timely") {
                  const tParsed = parseSmartGoalTimely({ timely: rawCell }, getActiveAppraisalYear());
                  if (tParsed.isStructured) {
                    gObj.timelyStartMonth = tParsed.startMonth;
                    gObj.timelyEndMonth = tParsed.endMonth;
                    gObj.timelyNote = tParsed.note;
                    gObj.timely = formatSmartGoalTimely(tParsed.startMonth, tParsed.endMonth, tParsed.note);
                  } else {
                    gObj.timely = rawCell;
                  }
                } else if (fieldKey === "bukti") {
                  const bPts = parseSmartGoalBuktiPoints({ bukti: rawCell });
                  if (bPts.length > 0) {
                    gObj.buktiPoints = bPts;
                    gObj.bukti = formatSmartGoalBuktiVertical(bPts);
                  } else {
                    gObj.bukti = rawCell;
                  }
                } else {
                  (gObj[fieldKey!] as unknown as string) = rawCell;
                }
              });
            }
          } else if (/^action\s*plan/i.test(col0) || col0) {
            imported.forEach((gObj, gi) => {
              const desc = String(r[gi + 1] ?? "").trim();
              if (desc) {
                gObj.actionPlans.push({
                  id: Date.now() + gi * 100 + gObj.actionPlans.length + 1,
                  description: desc,
                });
              }
            });
          }
        }

        // Pastikan setiap goal minimal memiliki 1 slot action plan agar form rapi
        imported.forEach((gObj, gi) => {
          if (gObj.actionPlans.length > 0) {
            const pts = gObj.actionPlans.map((ap) => ap.description.trim()).filter(Boolean);
            if (pts.length > 0) {
              gObj.attainable = formatSmartGoalAttainableVertical(pts);
            }
          } else if (gObj.attainable) {
            const pts = parseSmartGoalAttainablePoints({ attainable: gObj.attainable });
            gObj.attainable = formatSmartGoalAttainableVertical(pts);
            gObj.actionPlans = pts.map((description, pIdx) => ({
              id: Date.now() + gi * 100 + pIdx + 1,
              description,
            }));
          }
          if (gObj.actionPlans.length === 0) {
            gObj.actionPlans.push({ id: Date.now() + gi * 100 + 99, description: "" });
          }
          if (gObj.measurablePoints && gObj.measurablePoints.length > 0) {
            gObj.target = formatSmartGoalTargetSummaryFromPoints(gObj.measurablePoints) || gObj.target;
          } else if (gObj.measurable || gObj.target) {
            const mPts = parseSmartGoalMeasurablePoints(gObj);
            if (mPts.length > 0) {
              gObj.measurablePoints = mPts;
              gObj.measurable = formatSmartGoalMeasurableVertical(mPts);
              gObj.target = formatSmartGoalTargetSummaryFromPoints(mPts) || gObj.target;
            }
          }
          if (!gObj.buktiPoints || gObj.buktiPoints.length === 0) {
            const bPts = parseSmartGoalBuktiPoints({ bukti: gObj.bukti });
            gObj.buktiPoints = bPts.length > 0 ? bPts : [""];
          }
        });

        const nonEmptyGoals = imported.filter(
          (g) =>
            g.specific ||
            g.measurable ||
            g.attainable ||
            g.relevant ||
            g.timely ||
            g.bukti ||
            g.target ||
            g.actionPlans.some((ap) => ap.description),
        );
        if (nonEmptyGoals.length > 0) {
          updateGoalsAndPersist(nonEmptyGoals.map((g, idx) => ({ ...g, label: `Goals ${idx + 1}` })));
          toast.success(`${nonEmptyGoals.length} SMART Goals berhasil di-upload.`);
        } else {
          toast.error("File Excel belum berisi data SMART Goals.");
        }
        return;
      }

      // Mode 2: Fallback format baris-per-goal
      const hdrIdx = matrix.findIndex((r) => r.some((c) => /specific/i.test(c)));
      if (hdrIdx < 0) {
        toast.error("Format file Excel SMART Goals tidak dikenali.");
        return;
      }
      const headers = matrix[hdrIdx];
      const rows = matrix.slice(hdrIdx + 1);
      const findC = (pat: RegExp) => headers.findIndex((h) => pat.test(h.trim()));
      const goalsIdx = findC(/goals/i);
      const specificIdx = findC(/specific/i);
      const measurableIdx = findC(/measurable/i);
      const attainableIdx = findC(/attainable/i);
      const relevantIdx = findC(/relevant/i);
      const timelyIdx = findC(/time/i);
      const buktiIdx = findC(/bukti/i);
      const targetIdx = findC(/target/i);
      const apIdx = findC(/action/i);

      const imported: SmartGoal[] = rows
        .filter((r) => r.some((c) => c.trim()))
        .map((r, idx) => {
          const rawAttainable = attainableIdx >= 0 ? String(r[attainableIdx] ?? "") : "";
          const rawAps = apIdx >= 0 ? String(r[apIdx] ?? "") : "";
          const ptsFromApCol = parseSmartGoalAttainablePoints({ attainable: rawAps });
          const ptsFromAttCol = parseSmartGoalAttainablePoints({ attainable: rawAttainable });
          const effectivePts = ptsFromAttCol.length > 0 ? ptsFromAttCol : ptsFromApCol;
          const parsedAps = effectivePts.map((description, j) => ({
            id: Date.now() + idx * 100 + j + 1,
            description,
          }));
          return {
            id: Date.now() + idx,
            label: (goalsIdx >= 0 && r[goalsIdx]?.trim()) || `Goals ${idx + 1}`,
            specific: specificIdx >= 0 ? r[specificIdx] ?? "" : "",
            measurable: measurableIdx >= 0 ? r[measurableIdx] ?? "" : "",
            attainable: effectivePts.length > 0 ? formatSmartGoalAttainableVertical(effectivePts) : rawAttainable,
            relevant: relevantIdx >= 0 ? r[relevantIdx] ?? "" : "",
            timely: timelyIdx >= 0 ? r[timelyIdx] ?? "" : "",
            bukti: buktiIdx >= 0 ? r[buktiIdx] ?? "" : "",
            target: targetIdx >= 0 ? r[targetIdx] ?? "" : "",
            actionPlans: parsedAps.length > 0 ? parsedAps : [{ id: Date.now() + idx * 100 + 1, description: "" }],
          };
        });
      if (imported.length > 0) {
        updateGoalsAndPersist(normalizeSmartGoalsList(imported));
        toast.success(`${imported.length} SMART Goals berhasil di-upload.`);
      }
    } catch {
      toast.error("Gagal membaca file Excel SMART Goals.");
    }
  };

  const handleConfirm = () => {
    setShowConfirm(false);
    setShowSuccess(true);
  };

  const handleSuccessClose = () => {
    setShowSuccess(false);
    setDraftDirtyInSession(false);
    setSubmitted(true);
    setResultGoals(goals);
    saveSubmittedGoals(goals, {
      submitWorkflow: true,
      employeeId: pinnedOwnerRef.current.employeeId,
      ownerName: pinnedOwnerRef.current.name,
    });
    const next = readUserGoalsState();
    setStatusLabel(next.statusLabel);
    setStatusTone(next.statusTone);
    setWfRecState(next.wfRec);
    setView("results");
  };

  void ALL_TABS;
  const { isHeaderCollapsed } = useSelectedAppraisalYear();

  return (
    <div className="flex flex-col gap-6">
      {delegationAccess && (
        <DelegatedWorkspaceBanner
          delegator={ownerUser}
          actorName={actorName}
          access={delegationAccess}
          moduleLabel="SMART Goals Setting"
        />
      )}

      {!isHeaderCollapsed && (
        <ModuleApprovalStatusBar
          module="SMART Goals"
          phase="setting"
          submittedOverride={submitted}
          employeeId={ownerUser.employeeId}
        />
      )}

      {!submitted && !isViewOnly && view === "input" && (
        <InputView
          goals={goals}
          setGoals={updateGoalsAndPersist}
          minGoals={minGoals}
          onPreview={() => setView("preview")}
          onSubmit={() => {
            if (canCreate || canEdit) setShowConfirm(true);
          }}
          onExport={handleExport}
          onImport={handleImport}
          canCreate={canCreate}
          canEdit={canEdit}
          canDelete={canDelete}
          canSubmit={canCreate || canEdit}
        />
      )}
      {!submitted && !isViewOnly && view === "preview" && (
        <PreviewView
          goals={goals}
          minGoals={minGoals}
          onBack={() => setView("input")}
          onSubmit={() => {
            if (canCreate || canEdit) setShowConfirm(true);
          }}
          canSubmit={canCreate || canEdit}
        />
      )}
      {(submitted || isViewOnly) && (
        <ResultsView
          goals={resultGoals}
          statusLabel={statusLabel}
          statusTone={statusTone}
          wfRecord={wfRecState}
          onExport={handleExport}
        />
      )}

      <ApproverNotesHistory
        employeeId={ownerUser.employeeId}
        module="SMART Goals"
        phase="setting"
        title="Catatan dari Approver"
        defaultOpen={false}
      />

      {showConfirm && <ConfirmModal onCancel={() => setShowConfirm(false)} onConfirm={handleConfirm} />}
      {showSuccess && <SuccessModal onClose={handleSuccessClose} />}
      {sgDraftBlocker.state === "blocked" && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/45 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-7 text-center border border-sky-100">
            <div className="w-14 h-14 rounded-full bg-sky-50 border border-sky-200 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-7 h-7 text-sky-600" />
            </div>
            <h3 className="font-bold text-[#1A284F] text-lg mb-2">Tersimpan Otomatis sebagai Draft</h3>
            <p className="text-gray-600 text-sm leading-relaxed mb-6">
              Data SMART Goals yang telah Anda isi (<strong>{goals.length} Goals</strong>) belum di-submit dan telah{" "}
              <strong className="text-sky-700">otomatis disimpan sebagai Draft</strong> ke sistem. Anda dapat melanjutkan
              pengisian kembali kapan saja saat membuka halaman ini.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => sgDraftBlocker.reset?.()}
                className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Tetap di Halaman Ini
              </button>
              <button
                type="button"
                onClick={() => sgDraftBlocker.proceed?.()}
                className="px-5 py-2.5 rounded-xl bg-[#1A284F] text-white text-sm font-semibold hover:bg-[#131d3b] transition-colors"
              >
                OK, Tinggalkan Halaman
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function SMARTGoalsPage() {
  const { activeUser, allUsers } = useAuthStore();
  const [, setDelegTick] = useState(0);
  useEffect(() => {
    const r = () => setDelegTick((t) => t + 1);
    window.addEventListener(DELEGATION_EVENT, r);
    window.addEventListener("pa-db-hydrated", r);
    return () => {
      window.removeEventListener(DELEGATION_EVENT, r);
      window.removeEventListener("pa-db-hydrated", r);
    };
  }, []);

  const usersPool = allUsers.length > 0 ? allUsers : loadManagedUsers();
  const receivedDelegations = getReceivedWorkspaceDelegations(activeUser.employeeId, "smartGoalsSetting", usersPool);
  const workspaces: Array<{ id: string; label: string; owner: ManagedUser; access?: DelegationAccess }> = [
    ...receivedDelegations.map((d) => ({
      id: `deleg-${d.delegator.employeeId}`,
      label: `SMART Goals Setting · Delegasi: ${d.delegator.name}`,
      owner: d.delegator,
      access: d.access,
    })),
    {
      id: `self-${activeUser.employeeId}`,
      label: receivedDelegations.length > 0 ? `SMART Goals Setting Saya (${activeUser.name})` : "SMART Goals",
      owner: activeUser,
    },
  ];

  const [selectedWsId, setSelectedWsId] = useState<string>(() => workspaces[workspaces.length - 1]?.id ?? `self-${activeUser.employeeId}`);
  const activeWs = workspaces.find((w) => w.id === selectedWsId) ?? workspaces[workspaces.length - 1];
  const { isHeaderCollapsed } = useSelectedAppraisalYear();

  return (
    <div className="w-full flex flex-col gap-6">
      {!isHeaderCollapsed && (
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-[28px] font-bold text-[#1A284F] mb-1">SMART Goals</h1>
            <p className="text-gray-500 text-sm">2026 Performance Appraisal</p>
          </div>
        </div>
      )}

      {workspaces.length > 1 && (
        <div className="flex gap-1 border-b border-gray-200 flex-wrap">
          {workspaces.map((ws) => {
            const isActive = ws.id === activeWs.id;
            return (
              <button
                key={ws.id}
                type="button"
                onClick={() => setSelectedWsId(ws.id)}
                className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
                  isActive
                    ? "border-[#1A284F] text-[#1A284F] bg-[#1A284F]/5 rounded-t-lg"
                    : "border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50 rounded-t-lg"
                }`}
              >
                <span>{ws.label}</span>
                {ws.access && (
                  <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                    Delegasi
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <SMARTGoalsWorkspace
        key={activeWs.id}
        ownerUser={activeWs.owner}
        delegationAccess={activeWs.access}
        actorName={activeUser.name}
      />
    </div>
  );
}
