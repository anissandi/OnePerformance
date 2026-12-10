import { useState, useEffect, useMemo, useRef } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Check,
  Table2,
  SlidersHorizontal,
  Eye,
  Edit3,
  Layers,
  BarChart3,
  History,
  RefreshCw,
  Search,
  Link2,
  Calendar,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { toast } from "sonner";
import {
  buildDynamicDefaultCascadingCatalog,
  buildDynamicDefaultScopeCatalog,
  loadMasterKpi,
  loadMasterKpiBusinessHistory,
  loadMasterKpiFormats,
  MASTER_KPI_BIZ_HISTORY_KEY,
  MASTER_KPI_BIZ_HISTORY_UPDATED_EVENT,
  MASTER_KPI_FORMATS_KEY,
  MASTER_KPI_FORMATS_UPDATED_EVENT,
  MASTER_KPI_UPDATED_EVENT,
  resolveCascadingItemGroups,
  resolveScopeItemGroups,
  resolveSyncedBusinessKpiItems,
  saveMasterKpi,
  saveMasterKpiFormats,
  syncBidirectionalBusinessKpiScope,
  type MasterCodeDescItem,
  type MasterKpiBusinessHistoryEntry,
  type MasterKpiFormatsStore,
  type MasterKpiStore,
} from "./masterKpiStore";
import {
  AddCorporateKPIModal,
  AddKPIModal,
  CORPORATE_KPI,
  CorporateKPITable,
  KPISettingTable,
  PERSONAL_KPI,
  renameKpiSection,
  resolveKpiSectionLabel,
  resolvePersonalSectionLabel,
  type KPISetting,
  type Polaritas,
} from "../../supervisor/setting/KPISetting";
import ExportImportButton from "../../../components/ExportImportButton";
import { exportXLSX, parseXLSX } from "../../../utils/excelUtils";
import {
  applyBusinessExcelDraft,
  businessExcelColumns,
  businessExcelErrors,
  exportBusinessKpiExcel,
  readBusinessKpiExcel,
  type ExcelDraft,
} from "./masterKpiExcel";
import { MasterExecutiveSummaryTab } from "./MasterExecutiveSummaryTab";
import {
  canUserCreateOrTrackKpiBusinessScope,
  loadManagedUsers,
  useAuthStore,
} from "../../../store/authStore";
import { hasRolePermission } from "./AccessManagement";
import { isMenuVisibleInMenuManagement, MENU_UPDATED_EVENT } from "./MenuManagement";
import {
  getMasterCompanyGroups,
  getMasterCompanyLocations,
  MASTER_COMPANY_UPDATED_EVENT,
  resolveMasterGroupNameForUnit,
} from "./masterCompanyStore";
import {
  fetchAllBusinessKpiLive,
  refreshKvKeysFromBackend,
} from "../../../services/supabaseClient";
import {
  CYCLE_ARCHIVES_KEY,
  CYCLE_MGMT_KEY,
  CYCLE_UPDATED_EVENT,
  getAvailableAppraisalYears,
  loadCycleArchiveSnapshot,
  loadCycleManagementState,
} from "../../../store/cycleStore";
import { resolveArchivedBusinessFormat } from "./masterKpiArchive";

// ─── Types ────────────────────────────────────────────────────────────────────

type MainMasterTab = "kpi-format" | "executive-summary" | "kpi-variable";
type FormatSubTab = "kpi-group" | "kpi-unit" | "kpi-personal";

interface MasterItem { id: number; value: string; description?: string }

interface SectionConfig {
  key: keyof MasterKpiStore;
  label: string;
  color: string;           // tailwind bg for header dot
  hasDescription: boolean; // whether items have a description field
  descriptionOptional?: boolean;
  supportsCompanyGroupTag?: boolean;
  codeLabel?: string;
  descLabel?: string;
  modalGroup: "section" | "subsection";
  fieldHint: string;
}

// ─── Section definitions (100% tersinkron dengan Add New KPI Modal: Tab Section & Sub Section) ──

const SECTIONS: SectionConfig[] = [
  // 1. Variabel Tab Section pada Add New KPI Modal
  {
    key: "section",
    label: "Section (KPI Group & Unit)",
    color: "bg-purple-500",
    hasDescription: false,
    modalGroup: "section",
    fieldHint: "Tab Section → Field Section (KPI Group / Unit / Division)",
  },
  {
    key: "personalSection",
    label: "Section (KPI Personal)",
    color: "bg-violet-500",
    hasDescription: true,
    codeLabel: "Kode Section (mis. A, B)",
    descLabel: "Nama Section",
    modalGroup: "section",
    fieldHint: "Tab Section → Field Section (KPI Personal)",
  },
  {
    key: "sectionBobot",
    label: "Section Bobot",
    color: "bg-amber-500",
    hasDescription: false,
    modalGroup: "section",
    fieldHint: "Tab Section → Field Section Bobot",
  },
  {
    key: "cascadingTypes",
    label: "Cascading Type (Section & Sub Section)",
    color: "bg-cyan-500",
    hasDescription: true,
    codeLabel: "Kode Cascading (FC / PC / CC)",
    descLabel: "Deskripsi Cascading",
    modalGroup: "section",
    fieldHint: "Tab Section & Sub Section → Field Cascading",
  },
  // 2. Variabel Tab Sub Section pada Add New KPI Modal
  {
    key: "perspektif",
    label: "Perspektif",
    color: "bg-teal-500",
    hasDescription: false,
    modalGroup: "subsection",
    fieldHint: "Tab Sub Section → Field Perspektif",
  },
  {
    key: "satuan",
    label: "Satuan",
    color: "bg-orange-500",
    hasDescription: false,
    modalGroup: "subsection",
    fieldHint: "Tab Sub Section → Field Satuan (Unit)",
  },
  {
    key: "period",
    label: "Periode Satuan",
    color: "bg-rose-500",
    hasDescription: false,
    modalGroup: "subsection",
    fieldHint: "Tab Sub Section → Field Periode Satuan",
  },
  {
    key: "formula",
    label: "Formula Setahun / Pencapaian",
    color: "bg-sky-500",
    hasDescription: false,
    modalGroup: "subsection",
    fieldHint: "Tab Sub Section → Field Formula Setahun / Pencapaian",
  },
  {
    key: "trackingPeriod",
    label: "Periode Tracking",
    color: "bg-indigo-500",
    hasDescription: false,
    modalGroup: "subsection",
    fieldHint: "Tab Sub Section → Field Periode Tracking (Bulan; Triwulan; Semester; Quarter; Tahun)",
  },
  {
    key: "scope",
    label: "Scope",
    color: "bg-blue-500",
    hasDescription: false,
    supportsCompanyGroupTag: true,
    modalGroup: "subsection",
    fieldHint: "Default dari Company Group, Abb.Unit (/settings/master/company), Divisi & Departement (User Management)",
  },
  {
    key: "bobot",
    label: "Bobot KPI",
    color: "bg-fuchsia-500",
    hasDescription: false,
    modalGroup: "subsection",
    fieldHint: "Tab Sub Section → Field Bobot",
  },
  {
    key: "polaritas",
    label: "Polaritas",
    color: "bg-lime-600",
    hasDescription: false,
    modalGroup: "subsection",
    fieldHint: "Tab Sub Section → Field Polaritas",
  },
  {
    key: "cascading",
    label: "Cascading Role",
    color: "bg-emerald-500",
    hasDescription: true,
    descriptionOptional: true,
    supportsCompanyGroupTag: true,
    codeLabel: "Role Key",
    descLabel: "Role Name (Opsional)",
    modalGroup: "subsection",
    fieldHint: "Default dari Role Director & Abb.Unit (/settings/master/company); difilter per KPI Group",
  },
];

function storeToCardItems(stored: MasterKpiStore): Record<string, MasterItem[]> {
  const fromStrings = (vals: string[]): MasterItem[] =>
    vals.map((value, i) => ({ id: i + 1, value }));
  const fromCodeDesc = (items: MasterCodeDescItem[]): MasterItem[] =>
    items.map((c, i) => ({ id: i + 1, value: c.value, description: c.description }));
  return {
    section:         fromStrings(stored.section),
    personalSection: fromCodeDesc(stored.personalSection),
    sectionBobot:    fromStrings(stored.sectionBobot),
    cascadingTypes:  fromCodeDesc(stored.cascadingTypes),
    perspektif:      fromStrings(stored.perspektif),
    satuan:          fromStrings(stored.satuan),
    period:          fromStrings(stored.period),
    formula:         fromStrings(stored.formula),
    trackingPeriod:  fromStrings(stored.trackingPeriod),
    scope:           fromStrings(stored.scope),
    bobot:           fromStrings(stored.bobot),
    polaritas:       fromStrings(stored.polaritas),
    cascading:       fromCodeDesc(stored.cascading),
  };
}

function cardItemsToStore(data: Record<string, MasterItem[]>): MasterKpiStore {
  const toStrings = (arr?: MasterItem[]) => (arr ?? []).map((i) => i.value);
  const toCodeDesc = (arr?: MasterItem[]): MasterCodeDescItem[] =>
    (arr ?? []).map((i) => ({ value: i.value, description: i.description ?? "" }));
  return {
    section:         toStrings(data.section),
    personalSection: toCodeDesc(data.personalSection),
    sectionBobot:    toStrings(data.sectionBobot),
    cascadingTypes:  toCodeDesc(data.cascadingTypes),
    perspektif:      toStrings(data.perspektif),
    satuan:          toStrings(data.satuan),
    period:          toStrings(data.period),
    formula:         toStrings(data.formula),
    trackingPeriod:  toStrings(data.trackingPeriod),
    scope:           toStrings(data.scope),
    bobot:           toStrings(data.bobot),
    polaritas:       toStrings(data.polaritas),
    cascading:       toCodeDesc(data.cascading),
  };
}

function cloneKpiList(list: KPISetting[], idPrefix?: string): KPISetting[] {
  return list.map((it) => ({
    ...it,
    id: idPrefix && !it.id.startsWith(idPrefix) ? `${idPrefix}${it.id}` : it.id,
    monthlyTargets: it.monthlyTargets ? { ...it.monthlyTargets } : undefined,
    cascadingMap: it.cascadingMap ? { ...it.cascadingMap } : undefined,
  }));
}

function buildDefaultFormats(): MasterKpiFormatsStore<KPISetting> {
  const grpRsup = cloneKpiList(CORPORATE_KPI);
  const unitInd = cloneKpiList(CORPORATE_KPI, "unit-");
  return {
    group: grpRsup,
    unit: unitInd,
    personal: cloneKpiList(PERSONAL_KPI),
    groupByName: { "RSUP Group": grpRsup },
    unitByCompany: { "PT RSUP (Industry)": unitInd },
    sectionCascadeGroup: {},
    sectionCascadeUnit: {},
    sectionCascadeGroupByName: { "RSUP Group": {} },
    sectionCascadeUnitByCompany: { "PT RSUP (Industry)": {} },
  };
}

// Palet warna lembut korporat (tanpa ungu / pink) untuk tag Group & tag Unit Usaha
const SOFT_SCOPE_TAG_PALETTE = [
  {
    idle: "bg-sky-50/85 text-sky-800 border-sky-200 hover:bg-sky-100/80",
    active: "bg-sky-100 text-[#1A284F] border-sky-400 ring-2 ring-sky-200/70 shadow-2xs",
    dot: "bg-sky-500",
    badge: "bg-sky-200/80 text-sky-900",
  },
  {
    idle: "bg-emerald-50/85 text-emerald-800 border-emerald-200 hover:bg-emerald-100/80",
    active: "bg-emerald-100 text-emerald-950 border-emerald-400 ring-2 ring-emerald-200/70 shadow-2xs",
    dot: "bg-emerald-500",
    badge: "bg-emerald-200/80 text-emerald-900",
  },
  {
    idle: "bg-amber-50/85 text-amber-800 border-amber-200 hover:bg-amber-100/80",
    active: "bg-amber-100 text-amber-950 border-amber-400 ring-2 ring-amber-200/70 shadow-2xs",
    dot: "bg-amber-500",
    badge: "bg-amber-200/80 text-amber-900",
  },
  {
    idle: "bg-teal-50/85 text-teal-800 border-teal-200 hover:bg-teal-100/80",
    active: "bg-teal-100 text-teal-950 border-teal-400 ring-2 ring-teal-200/70 shadow-2xs",
    dot: "bg-teal-500",
    badge: "bg-teal-200/80 text-teal-900",
  },
  {
    idle: "bg-blue-50/85 text-blue-800 border-blue-200 hover:bg-blue-100/80",
    active: "bg-blue-100 text-blue-950 border-blue-400 ring-2 ring-blue-200/70 shadow-2xs",
    dot: "bg-blue-500",
    badge: "bg-blue-200/80 text-blue-900",
  },
  {
    idle: "bg-cyan-50/85 text-cyan-800 border-cyan-200 hover:bg-cyan-100/80",
    active: "bg-cyan-100 text-cyan-950 border-cyan-400 ring-2 ring-cyan-200/70 shadow-2xs",
    dot: "bg-cyan-500",
    badge: "bg-cyan-200/80 text-cyan-900",
  },
  {
    idle: "bg-orange-50/85 text-orange-800 border-orange-200 hover:bg-orange-100/80",
    active: "bg-orange-100 text-orange-950 border-orange-400 ring-2 ring-orange-200/70 shadow-2xs",
    dot: "bg-orange-500",
    badge: "bg-orange-200/80 text-orange-900",
  },
  {
    idle: "bg-slate-100/85 text-slate-700 border-slate-200 hover:bg-slate-200/80",
    active: "bg-slate-200/90 text-[#1A284F] border-slate-400 ring-2 ring-slate-300/70 shadow-2xs",
    dot: "bg-slate-500",
    badge: "bg-slate-300/80 text-slate-900",
  },
] as const;

// ─── Item Modal ───────────────────────────────────────────────────────────────

function ItemModal({
  title,
  item,
  hasDescription,
  descriptionOptional,
  supportsCompanyGroupTag,
  companyGroups = [],
  initialGroupTag = "*",
  codeLabel,
  descLabel,
  onSave,
  onClose,
}: {
  title: string;
  item?: MasterItem;
  hasDescription: boolean;
  descriptionOptional?: boolean;
  supportsCompanyGroupTag?: boolean;
  companyGroups?: string[];
  initialGroupTag?: string;
  codeLabel?: string;
  descLabel?: string;
  onSave: (value: string, description?: string, groupTag?: string) => void;
  onClose: () => void;
}) {
  const [value, setValue] = useState(item?.value ?? "");
  const [desc, setDesc]   = useState(item?.description ?? "");
  const [groupTag, setGroupTag] = useState<string>(initialGroupTag || "*");
  const isEdit = !!item;

  function handleSave() {
    const cleanVal = value.trim();
    if (!cleanVal) return;
    const cleanDesc = hasDescription
      ? (desc.trim() || (descriptionOptional ? cleanVal : ""))
      : undefined;
    onSave(cleanVal, cleanDesc, supportsCompanyGroupTag ? groupTag : undefined);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-bold text-[#1A284F] text-sm">{isEdit ? "Edit" : "Add"} {title}</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-4 h-4 text-gray-400" /></button>
        </div>
        <div className="px-5 py-4 flex flex-col gap-3">
          {supportsCompanyGroupTag && (
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wide text-gray-500 mb-1 block">
                Company Group (Filter Add/Edit KPI Modal)
              </label>
              <select
                value={groupTag}
                onChange={(e) => setGroupTag(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                <option value="*">Semua Group (All KPI Groups)</option>
                {companyGroups.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wide text-gray-500 mb-1 block">
              {hasDescription ? (codeLabel ?? "Code / Abbreviation") : "Value"}
            </label>
            <input
              autoFocus
              value={value}
              onChange={e => setValue(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") handleSave(); }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder={hasDescription ? (descriptionOptional ? "e.g. Director / RSUP IND" : "e.g. FC") : `Enter ${title} value`}
            />
          </div>
          {hasDescription && (
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wide text-gray-500 mb-1 block">
                {descLabel ?? "Description"}
              </label>
              <input
                value={desc}
                onChange={e => setDesc(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") handleSave(); }}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder={descriptionOptional ? "Kosongkan bila sama dengan Role Key" : "e.g. Full Cascading"}
              />
            </div>
          )}
        </div>
        <div className="px-5 pb-5 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">Cancel</button>
          <button
            onClick={handleSave}
            disabled={!value.trim()}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-[#1A284F] text-white hover:bg-[#131d3b] disabled:opacity-40 transition-colors"
          >
            <Save className="w-3.5 h-3.5" />{isEdit ? "Update" : "Add"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Single Section Card ──────────────────────────────────────────────────────

function SectionCard({
  cfg,
  items,
  companyGroups = [],
  resolveGroupTags,
  resolveSourceTag,
  onChange,
}: {
  cfg: SectionConfig;
  items: MasterItem[];
  companyGroups?: string[];
  resolveGroupTags?: (val: string) => string[];
  resolveSourceTag?: (val: string) => string | undefined;
  onChange: (
    items: MasterItem[],
    meta?: {
      savedValue?: string;
      previousValue?: string;
      groupTag?: string;
      deletedValue?: string;
    },
  ) => void;
}) {
  const [modal, setModal] = useState<{ open: boolean; item?: MasterItem }>({ open: false });
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [savedId, setSavedId] = useState<number | null>(null);

  function nextId() { return (items.length ? Math.max(...items.map(i => i.id)) : 0) + 1; }

  function handleSave(value: string, description?: string, groupTag?: string) {
    if (modal.item) {
      // update
      const prevVal = modal.item.value;
      const updated = items.map(i => i.id === modal.item!.id ? { ...i, value, description } : i);
      onChange(updated, { savedValue: value, previousValue: prevVal, groupTag });
      setSavedId(modal.item.id);
      setTimeout(() => setSavedId(null), 1500);
    } else {
      // add
      const newItem = { id: nextId(), value, description };
      onChange([...items, newItem], { savedValue: value, groupTag });
    }
    setModal({ open: false });
  }

  function handleDelete(id: number) {
    const deletedItem = items.find((i) => i.id === id);
    onChange(
      items.filter(i => i.id !== id),
      deletedItem ? { deletedValue: deletedItem.value } : undefined,
    );
    setDeleteId(null);
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div className="min-w-0 pr-2">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${cfg.color}`} />
            <span className="text-sm font-bold text-[#1A284F] truncate">{cfg.label}</span>
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-500 shrink-0">{items.length}</span>
          </div>
          <p className="text-[10px] text-gray-400 mt-0.5 truncate">{cfg.fieldHint}</p>
        </div>
        <button
          onClick={() => setModal({ open: true })}
          className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#1A284F] text-white hover:bg-[#131d3b] transition-colors shrink-0"
        >
          <Plus className="w-3 h-3" /> Add
        </button>
      </div>

      {/* Items */}
      <div className="divide-y divide-gray-50 max-h-64 overflow-y-auto">
        {items.length === 0 ? (
          <p className="text-center text-xs text-gray-400 py-6">No items yet. Click Add to create one.</p>
        ) : items.map(item => {
          const gTags = cfg.supportsCompanyGroupTag && resolveGroupTags ? resolveGroupTags(item.value) : [];
          const srcTag = cfg.supportsCompanyGroupTag && resolveSourceTag ? resolveSourceTag(item.value) : undefined;
          const gLabel =
            gTags.length === 0 || gTags.includes("*")
              ? "Semua Group"
              : gTags.join(", ");
          return (
          <div key={item.id} className={`flex items-center gap-3 px-4 py-2.5 group hover:bg-gray-50/60 transition-colors ${savedId === item.id ? "bg-emerald-50/60" : ""}`}>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-sm font-medium text-gray-800">{item.value}</span>
                {item.description && item.description !== item.value && (
                  <span className="text-xs text-gray-400">— {item.description}</span>
                )}
              </div>
              {cfg.supportsCompanyGroupTag && (
                <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-semibold">
                    {gLabel}
                  </span>
                  {srcTag && (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-medium">
                      {srcTag}
                    </span>
                  )}
                </div>
              )}
            </div>
            {savedId === item.id && <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => setModal({ open: true, item })}
                className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                title="Edit"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setDeleteId(item.id)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                title="Delete"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          );
        })}
      </div>

      {/* Add/Edit modal */}
      {modal.open && (
        <ItemModal
          title={cfg.label}
          item={modal.item}
          hasDescription={cfg.hasDescription}
          descriptionOptional={cfg.descriptionOptional}
          supportsCompanyGroupTag={cfg.supportsCompanyGroupTag}
          companyGroups={companyGroups}
          initialGroupTag={
            modal.item && cfg.supportsCompanyGroupTag && resolveGroupTags
              ? (() => {
                  const tags = resolveGroupTags(modal.item.value);
                  if (tags.includes("*") || tags.length !== 1) return "*";
                  return tags[0] || "*";
                })()
              : (companyGroups[0] ?? "*")
          }
          codeLabel={cfg.codeLabel}
          descLabel={cfg.descLabel}
          onSave={handleSave}
          onClose={() => setModal({ open: false })}
        />
      )}

      {/* Delete confirm */}
      {deleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setDeleteId(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xs mx-4 p-5" onClick={e => e.stopPropagation()}>
            <p className="font-bold text-gray-800 text-sm mb-1">Delete item?</p>
            <p className="text-xs text-gray-500 mb-4">
              "<span className="font-medium">{items.find(i => i.id === deleteId)?.value}</span>" will be permanently removed.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setDeleteId(null)} className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="px-4 py-2 text-sm font-semibold rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function MasterKPIPage() {
  const params = useParams<{ tab?: string; subtab?: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { activeUser } = useAuthStore();
  const [, setPermTick] = useState(0);

  useEffect(() => {
    const onPermSync = () => setPermTick((t) => t + 1);
    window.addEventListener("pa-access-updated", onPermSync);
    window.addEventListener(MENU_UPDATED_EVENT, onPermSync);
    return () => {
      window.removeEventListener("pa-access-updated", onPermSync);
      window.removeEventListener(MENU_UPDATED_EVENT, onPermSync);
    };
  }, []);

  const canViewExecutiveSummary = useMemo(() => {
    const r = activeUser.role || "Employee";
    return (
      isMenuVisibleInMenuManagement("analytics_executive_summary") &&
      hasRolePermission(r, "analytics_executive_summary", "view")
    );
  }, [activeUser.role, activeUser.employeeId]);

  const canEditMasterKpi = useMemo(() => {
    const r = activeUser.role || "Employee";
    return (
      r === "Administrator" ||
      r === "HR ICF" ||
      hasRolePermission(r, "setting_master_kpi", "edit")
    );
  }, [activeUser.role]);

  const baseMasterPath = useMemo(() => {
    const idx = location.pathname.indexOf("/settings/master/kpi");
    if (idx >= 0) {
      return location.pathname.slice(0, idx + "/settings/master/kpi".length);
    }
    return "/hr/settings/master/kpi";
  }, [location.pathname]);

  const activeMainTab: MainMasterTab =
    params.tab === "kpi-variable"
      ? "kpi-variable"
      : params.tab === "executive-summary" && canViewExecutiveSummary
      ? "executive-summary"
      : "kpi-format";
  const activeSubTab: FormatSubTab =
    params.subtab === "kpi-unit"
      ? "kpi-unit"
      : params.subtab === "kpi-personal"
      ? "kpi-personal"
      : "kpi-group";

  // Pastikan path URL selalu sesuai dengan tab & sub-tab yang sedang aktif
  useEffect(() => {
    if (!params.tab) {
      navigate(`${baseMasterPath}/kpi-format/kpi-group`, { replace: true });
    } else if (params.tab === "kpi-format" && !params.subtab) {
      navigate(`${baseMasterPath}/kpi-format/kpi-group`, { replace: true });
    } else if (params.tab === "executive-summary" && !canViewExecutiveSummary) {
      navigate(`${baseMasterPath}/kpi-format/kpi-group`, { replace: true });
    }
  }, [params.tab, params.subtab, baseMasterPath, navigate, canViewExecutiveSummary]);

  const handleMainTabChange = (nextTab: MainMasterTab) => {
    if (nextTab === "kpi-variable") {
      navigate(`${baseMasterPath}/kpi-variable`);
    } else if (nextTab === "executive-summary") {
      navigate(`${baseMasterPath}/executive-summary`);
    } else {
      navigate(`${baseMasterPath}/kpi-format/${activeSubTab}`);
    }
  };

  const handleSubTabChange = (nextSub: FormatSubTab) => {
    navigate(`${baseMasterPath}/kpi-format/${nextSub}`);
  };

  // ── State KPI Variable (tersinkron penuh ke database Supabase) ──
  const [masterStoreSnap, setMasterStoreSnap] = useState<MasterKpiStore>(() => loadMasterKpi());
  const [data, setData] = useState<Record<string, MasterItem[]>>(() =>
    storeToCardItems(loadMasterKpi()),
  );
  const dynScopeSourceMap = useMemo(() => buildDynamicDefaultScopeCatalog().sourceMap, [masterStoreSnap]);

  useEffect(() => {
    const syncVars = () => {
      const latest = loadMasterKpi();
      setMasterStoreSnap(latest);
      setData(storeToCardItems(latest));
    };
    window.addEventListener("pa-db-hydrated", syncVars);
    window.addEventListener(MASTER_KPI_UPDATED_EVENT, syncVars);
    window.addEventListener(MASTER_COMPANY_UPDATED_EVENT, syncVars);
    window.addEventListener("pa-auth-updated", syncVars);
    window.addEventListener("storage", syncVars);
    return () => {
      window.removeEventListener("pa-db-hydrated", syncVars);
      window.removeEventListener(MASTER_KPI_UPDATED_EVENT, syncVars);
      window.removeEventListener(MASTER_COMPANY_UPDATED_EVENT, syncVars);
      window.removeEventListener("pa-auth-updated", syncVars);
      window.removeEventListener("storage", syncVars);
    };
  }, []);

  function updateSection(
    key: keyof MasterKpiStore,
    items: MasterItem[],
    meta?: {
      savedValue?: string;
      previousValue?: string;
      groupTag?: string;
      deletedValue?: string;
    },
  ) {
    setData((prev) => {
      const next = { ...prev, [key]: items };
      const currentFull = loadMasterKpi();
      const baseNextStore: MasterKpiStore = {
        ...currentFull,
        ...cardItemsToStore(next),
        scopeGroupMap: { ...(currentFull.scopeGroupMap ?? {}) },
        cascadingGroupMap: { ...(currentFull.cascadingGroupMap ?? {}) },
        removedDefaultScopes: [...(currentFull.removedDefaultScopes ?? [])],
        removedDefaultCascading: [...(currentFull.removedDefaultCascading ?? [])],
      };
      if (key === "scope" && meta) {
        if (meta.previousValue && meta.previousValue !== meta.savedValue) {
          delete baseNextStore.scopeGroupMap![meta.previousValue];
        }
        if (meta.savedValue && meta.groupTag) {
          baseNextStore.scopeGroupMap![meta.savedValue] = [meta.groupTag];
          baseNextStore.removedDefaultScopes = (baseNextStore.removedDefaultScopes ?? []).filter(
            (s) => s.toLowerCase() !== meta.savedValue!.toLowerCase(),
          );
        }
        if (meta.deletedValue) {
          const lowDel = meta.deletedValue.toLowerCase();
          delete baseNextStore.scopeGroupMap![meta.deletedValue];
          const dynDefaults = buildDynamicDefaultScopeCatalog().items;
          if (dynDefaults.some((d) => d.toLowerCase() === lowDel)) {
            baseNextStore.removedDefaultScopes = Array.from(
              new Set([...(baseNextStore.removedDefaultScopes ?? []), lowDel]),
            );
          }
        }
      } else if (key === "cascading" && meta) {
        if (meta.previousValue && meta.previousValue !== meta.savedValue) {
          delete baseNextStore.cascadingGroupMap![meta.previousValue];
        }
        if (meta.savedValue && meta.groupTag) {
          baseNextStore.cascadingGroupMap![meta.savedValue] = [meta.groupTag];
          baseNextStore.removedDefaultCascading = (baseNextStore.removedDefaultCascading ?? []).filter(
            (s) => s.toLowerCase() !== meta.savedValue!.toLowerCase(),
          );
        }
        if (meta.deletedValue) {
          const lowDel = meta.deletedValue.toLowerCase();
          delete baseNextStore.cascadingGroupMap![meta.deletedValue];
          const dynDefaults = buildDynamicDefaultCascadingCatalog().items;
          if (dynDefaults.some((d) => d.value.toLowerCase() === lowDel)) {
            baseNextStore.removedDefaultCascading = Array.from(
              new Set([...(baseNextStore.removedDefaultCascading ?? []), lowDel]),
            );
          }
        }
      }
      saveMasterKpi(baseNextStore);
      setMasterStoreSnap(loadMasterKpi());
      return next;
    });
  }

  // ── State KPI Format: KPI (Group), KPI (Unit), KPI (Personal) ──
  const defaultFormatsMemo = useMemo(() => buildDefaultFormats(), []);
  const [formats, setFormats] = useState<MasterKpiFormatsStore<KPISetting>>(() =>
    loadMasterKpiFormats<KPISetting>(defaultFormatsMemo),
  );
  const [syncTick, setSyncTick] = useState(0);
  const [companyCatalogTick, setCompanyCatalogTick] = useState(0);
  const cycleState = loadCycleManagementState();
  const activeYear = cycleState.activeCycleYear;
  const [selectedYear, setSelectedYear] = useState(activeYear);
  const previousActiveYear = useRef(activeYear);
  const [headerCollapsed, setHeaderCollapsed] = useState(false);
  const [tableEditing, setTableEditing] = useState(false);
  const isHistoricalYear = selectedYear !== activeYear;
  const archive = useMemo(() => isHistoricalYear ? loadCycleArchiveSnapshot(selectedYear) : undefined, [isHistoricalYear, selectedYear, syncTick]);
  const availableYears = getAvailableAppraisalYears();

  useEffect(() => {
    const previous = previousActiveYear.current;
    previousActiveYear.current = activeYear;
    if (previous !== activeYear) {
      setSelectedYear((year) => year === previous ? activeYear : year);
    }
  }, [activeYear]);
  useEffect(() => {
    if (!availableYears.includes(selectedYear)) setSelectedYear(activeYear);
  }, [activeYear, selectedYear, availableYears.join(",")]);

  const availableGroups = useMemo(() => {
    const dyn = getMasterCompanyGroups().map((g) => g.name).filter(Boolean);
    const historical = archive
      ? [...Object.keys(archive.masterKpiFormats?.groupByName ?? {}), ...Object.keys(archive.kpiBusinessSettingByScope ?? {}).filter((k) => k.startsWith("corporate-")).map((k) => k.slice("corporate-".length))]
      : [];
    return Array.from(new Set([...(dyn.length > 0 ? dyn : ["RSUP Group", "Sambu Group"]), ...historical]));
  }, [companyCatalogTick, archive]);

  const availableUnits = useMemo(() => {
    const dyn = getMasterCompanyLocations().map((l) => l.company).filter(Boolean);
    const current = dyn.length > 0
      ? dyn
      : [
          "PT RSUP (Industry)",
          "PT RSUP (Perkebunan)",
          "PT RSTM",
          "PT GHS",
          "PT RSUP ASD",
          "PT Pulau Sambu (Jakarta)",
          "PT Pulau Sambu (Guntung)",
          "PT Pulau Sambu (Kuala Enok)",
        ];
    const historical = archive
      ? [...Object.keys(archive.masterKpiFormats?.unitByCompany ?? {}), ...Object.keys(archive.kpiBusinessSettingByScope ?? {}).filter((k) => k.startsWith("unit-")).map((k) => k.slice("unit-".length))]
      : [];
    return Array.from(new Set([...current, ...historical]));
  }, [companyCatalogTick, archive]);

  const [selectedGroupTag, setSelectedGroupTag] = useState<string>(() =>
    availableGroups.includes("RSUP Group") ? "RSUP Group" : availableGroups[0] ?? "RSUP Group",
  );
  const [selectedUnitTag, setSelectedUnitTag] = useState<string>(() =>
    availableUnits.includes("PT RSUP (Industry)") ? "PT RSUP (Industry)" : availableUnits[0] ?? "PT RSUP (Industry)",
  );

  useEffect(() => {
    if (!availableGroups.includes(selectedGroupTag)) {
      setSelectedGroupTag(availableGroups.includes("RSUP Group") ? "RSUP Group" : availableGroups[0] ?? "RSUP Group");
    }
  }, [availableGroups, selectedGroupTag]);

  useEffect(() => {
    if (!availableUnits.includes(selectedUnitTag)) {
      setSelectedUnitTag(
        availableUnits.includes("PT RSUP (Industry)")
          ? "PT RSUP (Industry)"
          : availableUnits[0] ?? "PT RSUP (Industry)",
      );
    }
  }, [availableUnits, selectedUnitTag]);

  const [showAddModalFor, setShowAddModalFor] = useState<FormatSubTab | null>(null);
  const [editingFormatModal, setEditingFormatModal] = useState<{
    sub: FormatSubTab;
    item: KPISetting;
    focusTarget?: boolean;
  } | null>(null);
  const [personalPreviewMode, setPersonalPreviewMode] = useState(false);
  const [excelDraft, setExcelDraft] = useState<ExcelDraft | null>(null);
  const [excelError, setExcelError] = useState("");
  const [historySearch, setHistorySearch] = useState("");
  const [historyPage, setHistoryPage] = useState(1);
  const HISTORY_PAGE_SIZE = 10;

  // Hidrasi langsung dari Supabase agar sinkron dua arah lintas akun & perangkat
  useEffect(() => {
    void Promise.all([
      fetchAllBusinessKpiLive<KPISetting>(),
      refreshKvKeysFromBackend([
        MASTER_KPI_FORMATS_KEY,
        "pa_kpi_business_by_scope_v1",
        MASTER_KPI_BIZ_HISTORY_KEY,
        CYCLE_MGMT_KEY,
        CYCLE_ARCHIVES_KEY,
      ]),
    ]).finally(() => {
      setFormats(loadMasterKpiFormats<KPISetting>(defaultFormatsMemo));
      setSyncTick((t) => t + 1);
    });
  }, [defaultFormatsMemo]);

  useEffect(() => {
    const syncFormats = () => {
      setFormats(loadMasterKpiFormats<KPISetting>(defaultFormatsMemo));
      setSyncTick((t) => t + 1);
    };
    const onCompanyUpdated = () => {
      setCompanyCatalogTick((t) => t + 1);
      syncFormats();
    };
    window.addEventListener("pa-db-hydrated", syncFormats);
    window.addEventListener(MASTER_KPI_FORMATS_UPDATED_EVENT, syncFormats);
    window.addEventListener(MASTER_KPI_BIZ_HISTORY_UPDATED_EVENT, syncFormats);
    window.addEventListener("appraisal-updated", syncFormats);
    window.addEventListener("pa-auth-updated", syncFormats);
    window.addEventListener(MASTER_COMPANY_UPDATED_EVENT, onCompanyUpdated);
    window.addEventListener(CYCLE_UPDATED_EVENT, syncFormats);
    window.addEventListener("storage", syncFormats);
    return () => {
      window.removeEventListener("pa-db-hydrated", syncFormats);
      window.removeEventListener(MASTER_KPI_FORMATS_UPDATED_EVENT, syncFormats);
      window.removeEventListener(MASTER_KPI_BIZ_HISTORY_UPDATED_EVENT, syncFormats);
      window.removeEventListener("appraisal-updated", syncFormats);
      window.removeEventListener("pa-auth-updated", syncFormats);
      window.removeEventListener(MASTER_COMPANY_UPDATED_EVENT, onCompanyUpdated);
      window.removeEventListener(CYCLE_UPDATED_EVENT, syncFormats);
      window.removeEventListener("storage", syncFormats);
    };
  }, [defaultFormatsMemo]);

  useEffect(() => {
    setHistoryPage(1);
  }, [activeSubTab, selectedGroupTag, selectedUnitTag, historySearch, selectedYear]);

  const persistFormats = (
    updater: (prev: MasterKpiFormatsStore<KPISetting>) => MasterKpiFormatsStore<KPISetting>,
    label: string,
  ) => {
    setFormats((prev) => {
      const next = updater(prev);
      saveMasterKpiFormats(next, label);
      return next;
    });
  };

  const activeGroupScopeKey = `corporate-${selectedGroupTag}`;
  const activeUnitScopeKey = `unit-${selectedUnitTag}`;

  const activeGroupItems = useMemo(
    () => isHistoricalYear ? resolveArchivedBusinessFormat<KPISetting>(archive, activeGroupScopeKey).items : resolveSyncedBusinessKpiItems<KPISetting>(activeGroupScopeKey, defaultFormatsMemo),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeGroupScopeKey, formats, defaultFormatsMemo, isHistoricalYear, archive],
  );
  const activeUnitItems = useMemo(
    () => isHistoricalYear ? resolveArchivedBusinessFormat<KPISetting>(archive, activeUnitScopeKey).items : resolveSyncedBusinessKpiItems<KPISetting>(activeUnitScopeKey, defaultFormatsMemo),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeUnitScopeKey, formats, defaultFormatsMemo, isHistoricalYear, archive],
  );

  const applyBidirectionalBizItems = (scopeKey: string, nextItems: KPISetting[]) => {
    syncBidirectionalBusinessKpiScope<KPISetting>({
      scopeKey,
      nextItems,
      fallbackFormats: defaultFormatsMemo,
      actorId: activeUser.employeeId,
      actorLabel: activeUser.name || activeUser.employeeId,
      source: "Master KPI",
    });
    setFormats(loadMasterKpiFormats<KPISetting>(defaultFormatsMemo));
    setSyncTick((t) => t + 1);
  };

  const linkedScopeUsers = useMemo(() => {
    if (activeSubTab !== "kpi-group" && activeSubTab !== "kpi-unit") return [];
    const all = loadManagedUsers();
    const scopeType = activeSubTab === "kpi-group" ? "group" : "unit";
    const scopeName = activeSubTab === "kpi-group" ? selectedGroupTag : selectedUnitTag;
    return all.filter(
      (u) => u.status === "Active" && canUserCreateOrTrackKpiBusinessScope(u, scopeType, scopeName),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSubTab, selectedGroupTag, selectedUnitTag, formats]);

  const activeHistoryEntries: MasterKpiBusinessHistoryEntry[] = useMemo(() => {
    if (activeSubTab !== "kpi-group" && activeSubTab !== "kpi-unit") return [];
    const scopeKey = activeSubTab === "kpi-group" ? activeGroupScopeKey : activeUnitScopeKey;
    const list = loadMasterKpiBusinessHistory(scopeKey);
    const q = historySearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (e) =>
        e.updatedBy.toLowerCase().includes(q) ||
        e.date.toLowerCase().includes(q) ||
        e.sectionUpdate.toLowerCase().includes(q) ||
        e.perspektifUpdate.toLowerCase().includes(q) ||
        e.kpiUpdate.toLowerCase().includes(q) ||
        e.columnUpdate.toLowerCase().includes(q) ||
        e.valueChange.toLowerCase().includes(q),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSubTab, activeGroupScopeKey, activeUnitScopeKey, historySearch, formats]);

  const currentFormatItems: KPISetting[] =
    activeSubTab === "kpi-group"
      ? activeGroupItems
      : activeSubTab === "kpi-unit"
      ? activeUnitItems
      : formats.personal;

  const totalBobotActive = useMemo(
    () =>
      currentFormatItems.reduce(
        (sum, item) => sum + (parseFloat(String(item.bobot ?? "0").replace("%", "")) || 0),
        0,
      ),
    [currentFormatItems],
  );

  const handleExportFormat = (sub: FormatSubTab) => {
    if (sub !== "kpi-personal") {
      exportBusinessKpiExcel(sub, sub === "kpi-group" ? selectedGroupTag : selectedUnitTag, sub === "kpi-group" ? activeGroupItems : activeUnitItems);
      return;
    }
    if (sub === "kpi-personal") {
      const headers = [
        "No", "Section", "Perspektif", "KPI", "Satuan", "Formula Setahun", "Scope",
        "Bobot", "Definisi", "Source", "Baseline 2025", "Target 2026", "Polaritas",
        "Detail Formula", "Keterangan", "Tracking Period",
      ];
      const rows = formats.personal.map((i) => [
        i.no, `Section ${i.section}`, i.perspektif, i.kpi, i.satuan, i.formula, i.scope ?? "",
        i.bobot, i.definisi, i.source, i.baseline2025, i.target2026, i.polaritas,
        i.detailFormula, i.keterangan ?? "", i.trackingPeriod ?? "",
      ]);
      exportXLSX("Master_KPI_Format_Personal_2026.xlsx", headers, rows);
      return;
    }

  };

  const handleImportFormat = async (sub: FormatSubTab, file: File) => {
    if (sub !== "kpi-personal") {
      try {
        const scope = sub === "kpi-group" ? selectedGroupTag : selectedUnitTag;
        const items = sub === "kpi-group" ? activeGroupItems : activeUnitItems;
        setExcelDraft(await readBusinessKpiExcel(file, sub, scope, items));
      } catch (error) {
        setExcelError(error instanceof Error ? error.message : "File Excel tidak dapat dibaca.");
      }
      return;
    }
    try {
      const { headers, rows } = await parseXLSX(file);
      const col = (pat: RegExp) => headers.findIndex((h) => pat.test(h.trim()));
      const noI = col(/^no$/i),
        sectionI = col(/section/i),
        perspektifI = col(/perspektif/i),
        kpiI = col(/^kpi$/i),
        satuanI = col(/satuan/i),
        formulaI = col(/formula/i),
        scopeI = col(/scope/i),
        bobotI = col(/bobot/i),
        definisiI = col(/definisi/i),
        sourceI = col(/source/i),
        baseI = col(/baseline/i),
        targetI = col(/target/i),
        polarI = col(/polaritas/i),
        detailI = col(/detail/i),
        ketI = col(/keterangan/i),
        trackI = col(/tracking/i);
      const g = (r: string[], i: number) => (i >= 0 ? r[i] ?? "" : "");
      const imported: KPISetting[] = rows
        .filter((r) => r.some((c) => c.trim()))
        .map((r, idx) => {
          return {
          id: `master-imp-${sub}-${Date.now()}-${idx}`,
          no: g(r, noI) || String(idx + 1),
          section: g(r, sectionI).toUpperCase().match(/[A-Z]/)?.[0] ?? "A",
          perspektif: g(r, perspektifI) || "Proses",
          kpi: g(r, kpiI),
          satuan: g(r, satuanI),
          formula: g(r, formulaI) || "Jumlah",
          scope: g(r, scopeI),
          bobot: g(r, bobotI) || "0%",
          definisi: g(r, definisiI),
          source: g(r, sourceI),
          baseline2025: g(r, baseI),
          target2026: g(r, targetI),
          polaritas: ((g(r, polarI) as Polaritas) || "Maximize"),
          detailFormula: g(r, detailI),
          keterangan: g(r, ketI),
          trackingPeriod: g(r, trackI) || "Bulan",
          monthlyTargets: {},
          colorIndicator: false,
          indicatorMode: "numeric",
        };
        });
      if (imported.length === 0) {
        toast.error("Tidak ada baris KPI valid pada file Excel.");
        return;
      }
      persistFormats((prev) => ({ ...prev, personal: imported }), sub);
      toast.success(`Berhasil meng-upload ${imported.length} item ke KPI (Personal).`);
    } catch {
      toast.error("Gagal membaca file Excel Master KPI.");
    }
  };

  const sectionGroupCards = SECTIONS.filter((s) => s.modalGroup === "section");
  const subSectionGroupCards = SECTIONS.filter((s) => s.modalGroup === "subsection");

  return (
    <div className="p-6 w-full space-y-5">
      {excelError && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/45 p-4" role="alertdialog" aria-modal="true" aria-labelledby="excel-error-title">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 id="excel-error-title" className="text-lg font-bold text-rose-700">Upload gagal</h2>
            <p className="mt-3 text-sm text-slate-700">{excelError}</p>
            <button type="button" onClick={() => setExcelError("")} className="mt-5 rounded-lg bg-[#1A284F] px-4 py-2 text-sm font-semibold text-white">Tutup</button>
          </div>
        </div>
      )}
      {excelDraft && (() => {
        const cols = businessExcelColumns(excelDraft.kind, excelDraft.version);
        const errors = excelDraft.rows.map((row) => businessExcelErrors(row, excelDraft.kind, masterStoreSnap, excelDraft.version));
        const errorCount = errors.reduce((sum, row) => sum + Object.keys(row).length, 0);
        const changedCount = excelDraft.rows.reduce((sum, row) => sum + row.values.filter((value, index) => value !== row.originalValues[index]).length, 0);
        const variableTones: Record<string, string> = {
          perspektif: "border-violet-200 bg-violet-50 text-violet-700",
          satuan: "border-sky-200 bg-sky-50 text-sky-700",
          formula: "border-indigo-200 bg-indigo-50 text-indigo-700",
          polaritas: "border-emerald-200 bg-emerald-50 text-emerald-700",
          baseline2025: "border-amber-200 bg-amber-50 text-amber-700",
          target2026: "border-blue-200 bg-blue-50 text-blue-700",
          trackingPeriod: "border-teal-200 bg-teal-50 text-teal-700",
        };
        return (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-4" role="dialog" aria-modal="true" aria-labelledby="excel-review-title">
            <div className="flex max-h-[90vh] w-full max-w-[96rem] flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-gradient-to-r from-slate-50 via-white to-sky-50 px-6 py-4">
                <div>
                  <span className="inline-flex rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-sky-700">Review import · {excelDraft.kind === "kpi-group" ? "KPI Group" : "KPI Unit"}</span>
                  <h2 id="excel-review-title" className="text-lg font-bold text-[#1A284F]">Tinjau Upload KPI — {excelDraft.scope}</h2>
                  <p className="mt-1 text-sm text-slate-500">Periksa dan sesuaikan nilai sebelum disimpan. Kolom bulan masuk ke Monthly Target, bukan kolom tabel KPI.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600">{excelDraft.rows.length} KPI</span>
                    <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">{changedCount} perubahan</span>
                    <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${errorCount ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}>{errorCount ? `${errorCount} nilai perlu diperbaiki` : "Validasi perubahan berhasil"}</span>
                  </div>
                  {excelDraft.version === "v1" && <p className="mt-2 text-xs text-amber-700">File format lama tidak memiliki kolom bulan; Monthly Target yang ada tetap dipertahankan.</p>}
                  {excelDraft.rows.some((row) => row.original.hasKpiSub && row.original.kpiSubs?.length) && <p className="mt-2 text-xs text-amber-700">Untuk KPI dengan Sub KPI, atur Monthly Target masing-masing Sub KPI di sistem.</p>}
                </div>
                <button type="button" aria-label="Tutup" onClick={() => setExcelDraft(null)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
              </div>
              <div className="overflow-auto bg-slate-50/70 p-4">
                <table className="w-full border-separate border-spacing-0 overflow-hidden rounded-xl border border-slate-200 text-xs">
                  <thead><tr className="bg-[#1A284F] text-white"><th className="sticky left-0 z-10 border-b border-r border-slate-500 bg-[#1A284F] px-3 py-3">Baris Excel</th>{cols.map((col) => <th key={col.field} className={`min-w-[150px] border-b border-r border-slate-500 px-3 py-3 ${col.field.startsWith("month:") ? "bg-[#294779]" : ""}`}>{col.label}</th>)}</tr></thead>
                  <tbody>{excelDraft.rows.map((row, rowIndex) => (
                    <tr key={row.id} className={rowIndex % 2 ? "bg-slate-50" : "bg-white"}>
                      <td className={`sticky left-0 z-[1] border-b border-r border-slate-200 px-3 text-center font-semibold text-slate-500 ${rowIndex % 2 ? "bg-slate-50" : "bg-white"}`}>{row.excelRow}</td>
                      {cols.map((col, colIndex) => (
                        <td key={col.field} className={`border-b border-r border-slate-200 p-2 align-top ${errors[rowIndex][colIndex] ? "bg-rose-50" : col.field.startsWith("month:") ? "bg-sky-50/40" : ""}`}>
                          {variableTones[col.field] && <span className={`mb-1 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${variableTones[col.field]}`}>{col.label} · {row.values[colIndex] || "—"}</span>}
                          {col.field.startsWith("month:") && <span className="mb-1 inline-flex rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700">Monthly Target</span>}
                          <textarea
                            aria-label={`${col.label}, baris ${row.excelRow}`}
                            title={errors[rowIndex][colIndex] || undefined}
                            readOnly={col.field === "no"}
                            value={row.values[colIndex]}
                            rows={2}
                            onChange={(event) => {
                              const value = event.target.value;
                              setExcelDraft((prev) => prev ? { ...prev, rows: prev.rows.map((entry, i) => i !== rowIndex ? entry : { ...entry, values: entry.values.map((v, j) => j === colIndex ? value : v) }) } : prev);
                            }}
                            className={`w-full min-w-[140px] resize-y rounded-lg border p-2 text-slate-700 outline-none transition-colors ${errors[rowIndex][colIndex] ? "border-rose-400 bg-rose-50" : row.values[colIndex] !== row.originalValues[colIndex] ? "border-blue-300 bg-blue-50/60" : "border-slate-200 bg-white"} ${col.field === "no" ? "bg-slate-50" : "focus:border-blue-500"}`}
                          />
                          {errors[rowIndex][colIndex] && <p className="mt-1 text-[10px] text-rose-700">{errors[rowIndex][colIndex]}</p>}
                        </td>
                      ))}
                    </tr>
                  ))}</tbody>
                </table>
              </div>
              <div className="flex justify-end gap-2 border-t border-slate-200 px-6 py-4">
                <button type="button" onClick={() => setExcelDraft(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Batal</button>
                <button type="button" disabled={errorCount > 0} onClick={() => {
                  const scopeKey = `${excelDraft.kind === "kpi-group" ? "corporate" : "unit"}-${excelDraft.scope}`;
                  const latest = resolveSyncedBusinessKpiItems<KPISetting>(scopeKey, defaultFormatsMemo);
                  if (latest.length !== excelDraft.rows.length || excelDraft.rows.some((row) => JSON.stringify(latest.find((item) => item.id === row.id)) !== JSON.stringify(row.original))) {
                    setExcelDraft(null);
                    setExcelError("Data KPI telah berubah sejak file dibaca. Unduh ulang sebelum mengedit.");
                    return;
                  }
                  const changed = excelDraft.rows.some((row) => row.values.some((value, i) => value !== row.originalValues[i]));
                  if (changed) {
                    const updates = new Map(applyBusinessExcelDraft(excelDraft).map((item) => [item.id, item]));
                    applyBidirectionalBizItems(scopeKey, latest.map((item) => updates.get(item.id) ?? item));
                  }
                  setExcelDraft(null);
                  toast.success(changed ? "Perubahan KPI berhasil disimpan." : "File sesuai; tidak ada perubahan untuk disimpan.");
                }} className="rounded-lg bg-[#1A284F] px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40">Simpan Perubahan</button>
              </div>
            </div>
          </div>
        );
      })()}
      {activeMainTab === "kpi-format" && activeSubTab !== "kpi-personal" && (
        headerCollapsed ? (
          <div className="flex justify-end">
            <button type="button" onClick={() => setHeaderCollapsed(false)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#1A284F] hover:bg-slate-50">
              <ChevronDown className="h-3.5 w-3.5" /> Show Header · {selectedYear}
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 flex-wrap rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-2xs">
            <div className="flex items-center gap-2.5 flex-wrap">
              <label htmlFor="master-kpi-year" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1A284F]">
                <Calendar className="h-3.5 w-3.5" /> Tahun Penilaian:
              </label>
              <select id="master-kpi-year" value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} disabled={tableEditing || Boolean(showAddModalFor || editingFormatModal || excelDraft)} className="rounded-lg border border-gray-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-[#1A284F] disabled:opacity-50">
                {availableYears.map((year) => <option key={year} value={year}>{year} {year === activeYear ? "(Current Cycle)" : "(History / Completed)"}</option>)}
              </select>
              <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${isHistoricalYear ? "border-amber-200 bg-amber-50 text-amber-800" : "border-sky-200 bg-sky-50 text-sky-800"}`}>
                {isHistoricalYear ? `Mode Histori (${selectedYear}) — Read Only` : cycleState.isCycleClosed ? `Siklus ${activeYear} Ditutup & Diarsipkan` : `Siklus Aktif ${activeYear}`}
              </span>
              {tableEditing && <span className="text-xs text-amber-700">Simpan atau batalkan edit sebelum mengganti tahun.</span>}
            </div>
            <button type="button" onClick={() => setHeaderCollapsed(true)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#1A284F] hover:bg-slate-100">
              <ChevronUp className="h-3.5 w-3.5" /> Collapse
            </button>
          </div>
        )
      )}
      {/* Header */}
      {(!headerCollapsed || activeMainTab !== "kpi-format" || activeSubTab === "kpi-personal") && <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-6 py-4 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-bold text-[#1A284F] text-xl">Master KPI</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Kelola template format KPI (Group, Unit, Personal) dan variabel dinamis untuk modal Add New KPI
          </p>
        </div>
        <div className="text-sm text-gray-400 flex items-center gap-1">
          <span>&#8962;</span><span>Home</span><span className="mx-1">›</span>
          <span>Setting</span><span className="mx-1">›</span>
          <span>Master</span><span className="mx-1">›</span>
          <span className="text-gray-500">KPI</span><span className="mx-1">›</span>
          <span className="font-medium text-gray-700">
            {activeMainTab === "kpi-format"
              ? "KPI Format"
              : activeMainTab === "executive-summary"
              ? "Executive Summary"
              : "KPI Variable"}
          </span>
        </div>
      </div>}

      {/* Main Tabs: KPI Format | Executive Summary | KPI Variable */}
      <div className="flex w-fit gap-1 rounded-xl bg-gray-100 p-1">
        <button
          type="button"
          onClick={() => handleMainTabChange("kpi-format")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
            activeMainTab === "kpi-format"
              ? "bg-white text-[#1A284F] shadow-sm"
              : "text-gray-500 hover:text-gray-800"
          }`}
        >
          <Table2 className="h-3.5 w-3.5" />
          KPI Format
        </button>
        {canViewExecutiveSummary && (
          <button
            type="button"
            onClick={() => handleMainTabChange("executive-summary")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
              activeMainTab === "executive-summary"
                ? "bg-white text-[#1A284F] shadow-sm"
                : "text-gray-500 hover:text-gray-800"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Executive Summary
          </button>
        )}
        <button
          type="button"
          onClick={() => handleMainTabChange("kpi-variable")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
            activeMainTab === "kpi-variable"
              ? "bg-white text-[#1A284F] shadow-sm"
              : "text-gray-500 hover:text-gray-800"
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          KPI Variable
        </button>
      </div>

      {/* ══ TAB 1: KPI FORMAT (KPI Group | KPI Unit | KPI Personal) ══ */}
      {activeMainTab === "kpi-format" && (
        <div className="space-y-4">
          {/* Sub-tab bar + summary badges */}
          <div className="flex items-center justify-between border-b border-gray-200 flex-wrap gap-3">
            <div className="flex gap-1 flex-wrap">
              {(
                [
                  { id: "kpi-group", label: "KPI (Group)", count: activeGroupItems.length },
                  { id: "kpi-unit", label: "KPI (Unit)", count: activeUnitItems.length },
                  { id: "kpi-personal", label: "KPI (Personal)", count: formats.personal.length },
                ] as const
              ).map((t) => {
                const isAct = activeSubTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSubTabChange(t.id)}
                    className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
                      isAct
                        ? "border-[#1A284F] text-[#1A284F] bg-[#1A284F]/5 rounded-t-lg"
                        : "border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50 rounded-t-lg"
                    }`}
                  >
                    <span>{t.label}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isAct ? "bg-[#1A284F] text-white" : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {t.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 pb-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A284F]/5 text-[#1A284F] text-xs font-semibold">
                Total KPI: <strong>{currentFormatItems.length}</strong>
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                  Math.round(totalBobotActive) === 100
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-amber-50 text-amber-700 border-amber-200"
                }`}
              >
                Total Bobot: <strong>{totalBobotActive}%</strong>
              </span>
            </div>
          </div>

          {isHistoricalYear && activeSubTab !== "kpi-personal" && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              {archive?.masterKpiFormats
                ? `Menampilkan snapshot format KPI siklus ${selectedYear}. Data histori hanya dapat dilihat.`
                : `Snapshot format master ${selectedYear} tidak tersedia. Jika ada, KPI Business yang tersimpan dalam arsip siklus ditampilkan sebagai referensi read-only.`}
            </div>
          )}

          {/* Sub-tab 1: KPI (Group) — disalin dari /kpi/corporate */}
          {activeSubTab === "kpi-group" && (
            <>
              <div className="rounded-xl border border-slate-200/90 bg-white px-4 py-3 shadow-2xs space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-500 mr-1">
                      Group:
                    </span>
                    {availableGroups.map((grp, idx) => {
                      const tone = SOFT_SCOPE_TAG_PALETTE[idx % SOFT_SCOPE_TAG_PALETTE.length];
                      const isSelected = selectedGroupTag === grp;
                      const grpCount = isHistoricalYear
                        ? resolveArchivedBusinessFormat<KPISetting>(archive, `corporate-${grp}`).items.length
                        : resolveSyncedBusinessKpiItems<KPISetting>(`corporate-${grp}`, defaultFormatsMemo).length;
                      return (
                        <button
                          key={grp}
                          type="button"
                          onClick={() => setSelectedGroupTag(grp)}
                          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                            isSelected ? tone.active : tone.idle
                          }`}
                        >
                          <span className={`w-2 h-2 rounded-full ${tone.dot}`} />
                          <span>KPI {grp.toUpperCase()}</span>
                          <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${tone.badge}`}>
                            {grpCount}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {!isHistoricalYear && <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50/80 border border-sky-200 text-[11px] text-sky-900">
                    <Link2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                    <span>
                      Sinkron 2 Arah dengan User KPI Group ({selectedGroupTag}):{" "}
                      <strong>
                        {linkedScopeUsers.length > 0
                          ? linkedScopeUsers.map((u) => u.name).join(", ")
                          : "Belum ada user yang diceklist di User Management"}
                      </strong>
                    </span>
                  </div>}
                </div>
              </div>
            {isHistoricalYear ? (
              resolveArchivedBusinessFormat<KPISetting>(archive, activeGroupScopeKey).available ? (
                <CorporateKPITable key={`${selectedYear}-${activeGroupScopeKey}`} items={activeGroupItems} companyGroup={selectedGroupTag} targetYear={selectedYear} sectionCascadeMap={archive?.masterKpiFormats?.sectionCascadeGroupByName?.[selectedGroupTag] ?? (selectedGroupTag === "RSUP Group" ? archive?.masterKpiFormats?.sectionCascadeGroup : undefined)} />
              ) : <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-600">Arsip format KPI Group untuk tahun dan group ini tidak tersedia.</div>
            ) : <CorporateKPITable
              showMonthlyTargetDetails
              key={activeGroupScopeKey}
              onEditingChange={setTableEditing}
              items={activeGroupItems}
              companyGroup={selectedGroupTag}
              onUpdateItem={(id, updates) =>
                applyBidirectionalBizItems(
                  activeGroupScopeKey,
                  activeGroupItems.map((i) => (i.id === id ? { ...i, ...updates } : i)),
                )
              }
              onBatchUpdateItems={(next) => applyBidirectionalBizItems(activeGroupScopeKey, next)}
              onDeleteItem={(id) =>
                applyBidirectionalBizItems(
                  activeGroupScopeKey,
                  activeGroupItems.filter((i) => i.id !== id),
                )
              }
              onOpenSubSectionModal={(item, focusTarget = false) =>
                setEditingFormatModal({ sub: "kpi-group", item, focusTarget })
              }
              onRenameSection={(oldSec, newSec) =>
                applyBidirectionalBizItems(
                  activeGroupScopeKey,
                  renameKpiSection(activeGroupItems, oldSec, newSec, false),
                )
              }
              onUpdateSectionMeta={(sec, patch) =>
                applyBidirectionalBizItems(
                  activeGroupScopeKey,
                  activeGroupItems.map((i) =>
                    i.section !== sec
                      ? i
                      : {
                          ...i,
                          sectionLabel:
                            patch.sectionLabel !== undefined
                              ? patch.sectionLabel
                              : (i.sectionLabel || resolveKpiSectionLabel(i)),
                          sectionBobot:
                            patch.sectionBobot !== undefined ? patch.sectionBobot : i.sectionBobot,
                        },
                  ),
                )
              }
              onAddClick={() => setShowAddModalFor("kpi-group")}
              onExport={() => handleExportFormat("kpi-group")}
              onImport={(file) => handleImportFormat("kpi-group", file)}
              sectionCascadeMap={
                formats.sectionCascadeGroupByName?.[selectedGroupTag] ??
                (selectedGroupTag === "RSUP Group" ? formats.sectionCascadeGroup ?? {} : {})
              }
              onSectionCascadeChange={(sec, val) =>
                persistFormats(
                  (prev) => ({
                    ...prev,
                    ...(selectedGroupTag === "RSUP Group"
                      ? { sectionCascadeGroup: { ...(prev.sectionCascadeGroup ?? {}), [sec]: val } }
                      : {}),
                    sectionCascadeGroupByName: {
                      ...(prev.sectionCascadeGroupByName ?? {}),
                      [selectedGroupTag]: {
                        ...(prev.sectionCascadeGroupByName?.[selectedGroupTag] ?? {}),
                        [sec]: val,
                      },
                    },
                  }),
                  `KPI (Group) Cascade — ${selectedGroupTag}`,
                )
              }
            />}
            </>
          )}

          {/* Sub-tab 2: KPI (Unit) — disalin dari /kpi/corporate-unit */}
          {activeSubTab === "kpi-unit" && (
            <>
              <div className="rounded-xl border border-slate-200/90 bg-white px-4 py-3 shadow-2xs space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Unit Usaha:
                  </span>
                  {!isHistoricalYear && <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-teal-50/80 border border-teal-200 text-[11px] text-teal-900">
                    <Link2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    <span>
                      Sinkron 2 Arah dengan User KPI Unit ({selectedUnitTag}):{" "}
                      <strong>
                        {linkedScopeUsers.length > 0
                          ? linkedScopeUsers.map((u) => u.name).join(", ")
                          : "Belum ada user yang diceklist di User Management"}
                      </strong>
                    </span>
                  </div>}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {availableUnits.map((unit, idx) => {
                    const tone = SOFT_SCOPE_TAG_PALETTE[idx % SOFT_SCOPE_TAG_PALETTE.length];
                    const isSelected = selectedUnitTag === unit;
                    const unitCount = isHistoricalYear
                      ? resolveArchivedBusinessFormat<KPISetting>(archive, `unit-${unit}`).items.length
                      : resolveSyncedBusinessKpiItems<KPISetting>(`unit-${unit}`, defaultFormatsMemo).length;
                    return (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => setSelectedUnitTag(unit)}
                        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                          isSelected ? tone.active : tone.idle
                        }`}
                      >
                        <span className={`w-2 h-2 rounded-full ${tone.dot}`} />
                        <span>KPI {unit}</span>
                        <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${tone.badge}`}>
                          {unitCount}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            {isHistoricalYear ? (
              resolveArchivedBusinessFormat<KPISetting>(archive, activeUnitScopeKey).available ? (
                <CorporateKPITable key={`${selectedYear}-${activeUnitScopeKey}`} items={activeUnitItems} companyGroup={resolveMasterGroupNameForUnit(selectedUnitTag)} hideScope hideCascading targetYear={selectedYear} sectionCascadeMap={archive?.masterKpiFormats?.sectionCascadeUnitByCompany?.[selectedUnitTag] ?? (selectedUnitTag === "PT RSUP (Industry)" ? archive?.masterKpiFormats?.sectionCascadeUnit : undefined)} />
              ) : <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-600">Arsip format KPI Unit untuk tahun dan unit ini tidak tersedia.</div>
            ) : <CorporateKPITable
              showMonthlyTargetDetails
              key={activeUnitScopeKey}
              onEditingChange={setTableEditing}
              items={activeUnitItems}
              companyGroup={resolveMasterGroupNameForUnit(selectedUnitTag)}
              hideScope={true}
              hideCascading={true}
              onOpenSubSectionModal={(item, focusTarget = false) =>
                setEditingFormatModal({ sub: "kpi-unit", item, focusTarget })
              }
              onUpdateItem={(id, updates) =>
                applyBidirectionalBizItems(
                  activeUnitScopeKey,
                  activeUnitItems.map((i) => (i.id === id ? { ...i, ...updates } : i)),
                )
              }
              onBatchUpdateItems={(next) => applyBidirectionalBizItems(activeUnitScopeKey, next)}
              onDeleteItem={(id) =>
                applyBidirectionalBizItems(
                  activeUnitScopeKey,
                  activeUnitItems.filter((i) => i.id !== id),
                )
              }
              onRenameSection={(oldSec, newSec) =>
                applyBidirectionalBizItems(
                  activeUnitScopeKey,
                  renameKpiSection(activeUnitItems, oldSec, newSec, false),
                )
              }
              onUpdateSectionMeta={(sec, patch) =>
                applyBidirectionalBizItems(
                  activeUnitScopeKey,
                  activeUnitItems.map((i) =>
                    i.section !== sec
                      ? i
                      : {
                          ...i,
                          sectionLabel:
                            patch.sectionLabel !== undefined
                              ? patch.sectionLabel
                              : (i.sectionLabel || resolveKpiSectionLabel(i)),
                          sectionBobot:
                            patch.sectionBobot !== undefined ? patch.sectionBobot : i.sectionBobot,
                        },
                  ),
                )
              }
              onAddClick={() => setShowAddModalFor("kpi-unit")}
              onExport={() => handleExportFormat("kpi-unit")}
              onImport={(file) => handleImportFormat("kpi-unit", file)}
              sectionCascadeMap={
                formats.sectionCascadeUnitByCompany?.[selectedUnitTag] ??
                (selectedUnitTag === "PT RSUP (Industry)" ? formats.sectionCascadeUnit ?? {} : {})
              }
              onSectionCascadeChange={(sec, val) =>
                persistFormats(
                  (prev) => ({
                    ...prev,
                    ...(selectedUnitTag === "PT RSUP (Industry)"
                      ? { sectionCascadeUnit: { ...(prev.sectionCascadeUnit ?? {}), [sec]: val } }
                      : {}),
                    sectionCascadeUnitByCompany: {
                      ...(prev.sectionCascadeUnitByCompany ?? {}),
                      [selectedUnitTag]: {
                        ...(prev.sectionCascadeUnitByCompany?.[selectedUnitTag] ?? {}),
                        [sec]: val,
                      },
                    },
                  }),
                  `KPI (Unit) Cascade — ${selectedUnitTag}`,
                )
              }
            />}
            </>
          )}

          {/* History Update di bawah tabel Master KPI Business (KPI Group & KPI Unit) */}
          {!isHistoricalYear && (activeSubTab === "kpi-group" || activeSubTab === "kpi-unit") && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-5 py-3.5 bg-slate-50/80 border-b border-gray-200 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#1A284F]/10 text-[#1A284F] flex items-center justify-center">
                    <History className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#1A284F]">
                      History Update — {activeSubTab === "kpi-group" ? `KPI ${selectedGroupTag.toUpperCase()}` : `KPI ${selectedUnitTag}`}
                    </h3>
                    <p className="text-[11px] text-gray-500">
                      Mencatat seluruh riwayat perubahan baik dari halaman Master KPI maupun dari halaman KPI Setting user terkait
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={historySearch}
                      onChange={(e) => setHistorySearch(e.target.value)}
                      placeholder="Cari user, KPI, kolom..."
                      className="pl-8 pr-3 py-1.5 text-xs border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-200 w-56"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      void Promise.all([
                        fetchAllBusinessKpiLive<KPISetting>(),
                        refreshKvKeysFromBackend([
                          MASTER_KPI_FORMATS_KEY,
                          "pa_kpi_business_by_scope_v1",
                          MASTER_KPI_BIZ_HISTORY_KEY,
                        ]),
                      ]).finally(() => {
                        setFormats(loadMasterKpiFormats<KPISetting>(defaultFormatsMemo));
                        setSyncTick((t) => t + 1);
                        toast.success("Data Master KPI & History Update telah disinkronkan dari database.");
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-gray-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Refresh
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#1A284F] text-white">
                      <th className="py-2.5 px-3.5 text-left font-semibold whitespace-nowrap border-r border-white/15">Update by</th>
                      <th className="py-2.5 px-3.5 text-center font-semibold whitespace-nowrap border-r border-white/15">Date</th>
                      <th className="py-2.5 px-3.5 text-center font-semibold whitespace-nowrap border-r border-white/15">Time</th>
                      <th className="py-2.5 px-3.5 text-left font-semibold whitespace-nowrap border-r border-white/15">Section Update</th>
                      <th className="py-2.5 px-3.5 text-left font-semibold whitespace-nowrap border-r border-white/15">Perspektif Update</th>
                      <th className="py-2.5 px-3.5 text-left font-semibold whitespace-nowrap border-r border-white/15">KPI Update</th>
                      <th className="py-2.5 px-3.5 text-left font-semibold whitespace-nowrap border-r border-white/15">Column Update</th>
                      <th className="py-2.5 px-3.5 text-left font-semibold min-w-[260px]">Value Change</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeHistoryEntries.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-10 px-4 text-center text-gray-400">
                          Belum ada riwayat perubahan pada{" "}
                          <strong className="text-gray-500">
                            {activeSubTab === "kpi-group" ? `KPI ${selectedGroupTag.toUpperCase()}` : `KPI ${selectedUnitTag}`}
                          </strong>
                          . Setiap penambahan, pengeditan, atau penghapusan baris KPI di Master maupun di akun user terkait akan tercatat otomatis di sini.
                        </td>
                      </tr>
                    ) : (
                      activeHistoryEntries
                        .slice((historyPage - 1) * HISTORY_PAGE_SIZE, historyPage * HISTORY_PAGE_SIZE)
                        .map((entry, rIdx) => (
                          <tr
                            key={entry.id}
                            className={rIdx % 2 === 0 ? "bg-white hover:bg-sky-50/40" : "bg-slate-50/60 hover:bg-sky-50/40"}
                          >
                            <td className="py-2.5 px-3.5 border-b border-gray-100 font-semibold text-gray-800 whitespace-nowrap">
                              <div className="flex flex-col gap-0.5">
                                <span>{entry.updatedBy}</span>
                                <span
                                  className={`inline-flex w-fit px-1.5 py-0.2 rounded text-[10px] font-semibold ${
                                    entry.source === "Master KPI"
                                      ? "bg-sky-50 text-sky-700 border border-sky-200"
                                      : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                  }`}
                                >
                                  {entry.source}
                                </span>
                              </div>
                            </td>
                            <td className="py-2.5 px-3.5 border-b border-gray-100 text-center text-gray-600 whitespace-nowrap font-medium">
                              {entry.date}
                            </td>
                            <td className="py-2.5 px-3.5 border-b border-gray-100 text-center text-gray-500 whitespace-nowrap font-mono text-[11px]">
                              {entry.time}
                            </td>
                            <td className="py-2.5 px-3.5 border-b border-gray-100 text-gray-700">
                              {entry.sectionUpdate}
                            </td>
                            <td className="py-2.5 px-3.5 border-b border-gray-100 text-gray-700 whitespace-nowrap">
                              {entry.perspektifUpdate}
                            </td>
                            <td className="py-2.5 px-3.5 border-b border-gray-100 font-medium text-[#1A284F]">
                              {entry.kpiUpdate}
                            </td>
                            <td className="py-2.5 px-3.5 border-b border-gray-100 whitespace-nowrap">
                              <span className="inline-flex px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 font-semibold text-[11px]">
                                {entry.columnUpdate}
                              </span>
                            </td>
                            <td className="py-2.5 px-3.5 border-b border-gray-100 text-gray-700 break-words">
                              {entry.valueChange}
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
              {activeHistoryEntries.length > HISTORY_PAGE_SIZE && (
                <div className="px-4 py-2.5 bg-slate-50/70 border-t border-gray-200 flex items-center justify-between text-xs text-gray-600">
                  <span>
                    Menampilkan {(historyPage - 1) * HISTORY_PAGE_SIZE + 1}–
                    {Math.min(historyPage * HISTORY_PAGE_SIZE, activeHistoryEntries.length)} dari{" "}
                    <strong>{activeHistoryEntries.length}</strong> riwayat update
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={historyPage <= 1}
                      onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
                      className="px-2.5 py-1 rounded border border-gray-200 bg-white disabled:opacity-40 hover:bg-gray-50 font-semibold cursor-pointer"
                    >
                      Prev
                    </button>
                    <span className="px-2 font-semibold text-[#1A284F]">
                      Hal {historyPage} / {Math.ceil(activeHistoryEntries.length / HISTORY_PAGE_SIZE)}
                    </span>
                    <button
                      type="button"
                      disabled={historyPage >= Math.ceil(activeHistoryEntries.length / HISTORY_PAGE_SIZE)}
                      onClick={() =>
                        setHistoryPage((p) =>
                          Math.min(Math.ceil(activeHistoryEntries.length / HISTORY_PAGE_SIZE), p + 1),
                        )
                      }
                      className="px-2.5 py-1 rounded border border-gray-200 bg-white disabled:opacity-40 hover:bg-gray-50 font-semibold cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Sub-tab 3: KPI (Personal) — disalin dari /kpi/personal */}
          {activeSubTab === "kpi-personal" && (
            <KPISettingTable
              items={formats.personal}
              editable={!personalPreviewMode}
              isPreviewMode={personalPreviewMode}
              hideCascading={true}
              onOpenSubSectionModal={
                !personalPreviewMode
                  ? (item, focusTarget = false) =>
                      setEditingFormatModal({ sub: "kpi-personal", item, focusTarget })
                  : undefined
              }
              onUpdateItem={(id, updates) =>
                persistFormats(
                  (prev) => ({
                    ...prev,
                    personal: prev.personal.map((i) => (i.id === id ? { ...i, ...updates } : i)),
                  }),
                  "KPI (Personal)",
                )
              }
              onBatchUpdateItems={(next) =>
                persistFormats((prev) => ({ ...prev, personal: next }), "KPI (Personal) — Global Edit")
              }
              onDelete={(id) =>
                persistFormats(
                  (prev) => ({
                    ...prev,
                    personal: prev.personal.filter((i) => i.id !== id),
                  }),
                  "KPI (Personal)",
                )
              }
              onRenameSection={(oldSec, newSec) =>
                persistFormats(
                  (prev) => ({ ...prev, personal: renameKpiSection(prev.personal, oldSec, newSec, true) }),
                  "KPI (Personal) — Urutan Section",
                )
              }
              onUpdateSectionMeta={(sec, patch) =>
                persistFormats(
                  (prev) => ({
                    ...prev,
                    personal: prev.personal.map((i) =>
                      i.section !== sec
                        ? i
                        : {
                            ...i,
                            sectionLabel: patch.sectionLabel !== undefined ? patch.sectionLabel : (i.sectionLabel || resolvePersonalSectionLabel(i)),
                            sectionBobot: patch.sectionBobot !== undefined ? patch.sectionBobot : i.sectionBobot,
                          },
                    ),
                  }),
                  "KPI (Personal) — Section Meta",
                )
              }
              toolbarRightExtra={
                <>
                  {!personalPreviewMode && (
                    <button
                      type="button"
                      onClick={() => setShowAddModalFor("kpi-personal")}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white border border-blue-600 hover:bg-blue-700 shadow-2xs transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add KPI
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setPersonalPreviewMode((p) => !p)}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      personalPreviewMode
                        ? "bg-slate-700 text-white border border-slate-700 hover:bg-slate-800"
                        : "bg-amber-50 border border-amber-300 text-amber-700 hover:bg-amber-100"
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {personalPreviewMode ? "Back to Edit" : "Preview"}
                  </button>
                  <ExportImportButton
                    onExport={() => handleExportFormat("kpi-personal")}
                    onImport={(file) => handleImportFormat("kpi-personal", file)}
                    size="sm"
                  />
                </>
              }
            />
          )}

          {/* Add New KPI Modals untuk ketiga format (otomatis insert Keterangan ke kolom Keterangan setelah Detail Formula) */}
          {showAddModalFor === "kpi-group" && (
            <AddCorporateKPIModal
              sectionLabel="KPI (Group)"
              companyGroup={selectedGroupTag}
              existingItems={activeGroupItems}
              onAdd={(newItem) => {
                applyBidirectionalBizItems(activeGroupScopeKey, [...activeGroupItems, newItem]);
                toast.success(`KPI No. ${newItem.no} berhasil ditambahkan ke KPI ${selectedGroupTag.toUpperCase()} & tersinkron ke user terkait.`);
              }}
              onClose={() => setShowAddModalFor(null)}
            />
          )}
          {showAddModalFor === "kpi-unit" && (
            <AddCorporateKPIModal
              sectionLabel="KPI (Unit)"
              companyGroup={resolveMasterGroupNameForUnit(selectedUnitTag)}
              existingItems={activeUnitItems}
              hideScope={true}
              hideCascading={true}
              onAdd={(newItem) => {
                applyBidirectionalBizItems(activeUnitScopeKey, [...activeUnitItems, newItem]);
                toast.success(`KPI No. ${newItem.no} berhasil ditambahkan ke KPI ${selectedUnitTag} & tersinkron ke user terkait.`);
              }}
              onClose={() => setShowAddModalFor(null)}
            />
          )}
          {showAddModalFor === "kpi-personal" && (
            <AddKPIModal
              existingItems={formats.personal}
              hideCascading={true}
              onAdd={(newItem) => {
                persistFormats(
                  (prev) => ({ ...prev, personal: [...prev.personal, newItem] }),
                  "KPI (Personal) — Add KPI",
                );
                toast.success(`KPI No. ${newItem.no} berhasil ditambahkan ke Master KPI (Personal).`);
              }}
              onClose={() => setShowAddModalFor(null)}
            />
          )}
          {editingFormatModal?.sub === "kpi-group" && (
            <AddCorporateKPIModal
              sectionLabel="KPI (Group)"
              companyGroup={selectedGroupTag}
              existingItems={activeGroupItems}
              editingItem={editingFormatModal.item}
              focusTargetAdjustment={editingFormatModal.focusTarget}
              onAdd={() => {}}
              onSaveEdit={(updated) => {
                applyBidirectionalBizItems(
                  activeGroupScopeKey,
                  activeGroupItems.map((i) => (i.id === updated.id ? updated : i)),
                );
                toast.success(`KPI No. ${updated.no} berhasil diperbarui di KPI ${selectedGroupTag.toUpperCase()}.`);
              }}
              onClose={() => setEditingFormatModal(null)}
            />
          )}
          {editingFormatModal?.sub === "kpi-unit" && (
            <AddCorporateKPIModal
              sectionLabel="KPI (Unit)"
              companyGroup={resolveMasterGroupNameForUnit(selectedUnitTag)}
              existingItems={activeUnitItems}
              editingItem={editingFormatModal.item}
              focusTargetAdjustment={editingFormatModal.focusTarget}
              hideScope={true}
              hideCascading={true}
              onAdd={() => {}}
              onSaveEdit={(updated) => {
                applyBidirectionalBizItems(
                  activeUnitScopeKey,
                  activeUnitItems.map((i) => (i.id === updated.id ? updated : i)),
                );
                toast.success(`KPI No. ${updated.no} berhasil diperbarui di KPI ${selectedUnitTag}.`);
              }}
              onClose={() => setEditingFormatModal(null)}
            />
          )}
          {editingFormatModal?.sub === "kpi-personal" && (
            <AddKPIModal
              existingItems={formats.personal}
              editingItem={editingFormatModal.item}
              focusTargetAdjustment={editingFormatModal.focusTarget}
              hideCascading={true}
              onAdd={() => {}}
              onSaveEdit={(updated) => {
                persistFormats(
                  (prev) => ({
                    ...prev,
                    personal: prev.personal.map((i) => (i.id === updated.id ? updated : i)),
                  }),
                  "KPI (Personal) — Edit KPI",
                );
                toast.success(`KPI No. ${updated.no} berhasil diperbarui di Master KPI (Personal).`);
              }}
              onClose={() => setEditingFormatModal(null)}
            />
          )}
        </div>
      )}

      {/* ══ TAB 2: EXECUTIVE SUMMARY (KPI Business: RSUP Group & Unit Usaha) ══ */}
      {activeMainTab === "executive-summary" && canViewExecutiveSummary && (
        <MasterExecutiveSummaryTab canEdit={canEditMasterKpi} />
      )}

      {/* ══ TAB 2: KPI VARIABLE (Sinkron penuh dengan Add New KPI Modal: Tab Section & Tab Sub Section) ══ */}
      {activeMainTab === "kpi-variable" && (
        <div className="space-y-6">
          {/* Kelompok 1: Variabel Tab Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#1A284F] text-white flex items-center justify-center">
                <Layers className="w-3.5 h-3.5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#1A284F]">
                  Variabel Tab Section (Add New KPI Modal)
                </h2>
                <p className="text-xs text-gray-500">
                  Perubahan pada kartu di bawah ini langsung memperbarui pilihan pada tab Section di modal Add New KPI (/setting/kpi &amp; KPI Format)
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {sectionGroupCards.map((cfg) => (
                <SectionCard
                  key={cfg.key}
                  cfg={cfg}
                  items={data[cfg.key] ?? []}
                  companyGroups={availableGroups}
                  onChange={(items, meta) => updateSection(cfg.key, items, meta)}
                />
              ))}
            </div>
          </div>

          {/* Kelompok 2: Variabel Tab Sub Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                <SlidersHorizontal className="w-3.5 h-3.5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#1A284F]">
                  Variabel Tab Sub Section (Add New KPI Modal)
                </h2>
                <p className="text-xs text-gray-500">
                  Perubahan pada kartu di bawah ini langsung memperbarui pilihan field pada tab Sub Section di modal Add New KPI (/setting/kpi &amp; KPI Format)
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {subSectionGroupCards.map((cfg) => (
                <SectionCard
                  key={cfg.key}
                  cfg={cfg}
                  items={data[cfg.key] ?? []}
                  companyGroups={availableGroups}
                  resolveGroupTags={
                    cfg.key === "scope"
                      ? (val) => resolveScopeItemGroups(val, masterStoreSnap)
                      : cfg.key === "cascading"
                      ? (val) => resolveCascadingItemGroups(val, masterStoreSnap)
                      : undefined
                  }
                  resolveSourceTag={
                    cfg.key === "scope"
                      ? (val) => {
                          const low = val.trim().toLowerCase();
                          for (const [k, src] of Object.entries(dynScopeSourceMap)) {
                            if (k.trim().toLowerCase() === low) return src;
                          }
                          return "Custom Admin";
                        }
                      : cfg.key === "cascading"
                      ? (val) => {
                          const low = val.trim().toLowerCase();
                          if (low === "director") return "Role Director";
                          const dynCasc = buildDynamicDefaultCascadingCatalog().items;
                          if (dynCasc.some((c) => c.value.trim().toLowerCase() === low)) {
                            return "Abb.Unit";
                          }
                          return "Custom Admin";
                        }
                      : undefined
                  }
                  onChange={(items, meta) => updateSection(cfg.key, items, meta)}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
