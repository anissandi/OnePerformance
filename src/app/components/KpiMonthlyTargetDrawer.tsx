import React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { resolveKpiColorBandMeta } from "../utils/kpiNumberAndPeriod";

type TargetItem = {
  kpi: string;
  perspektif?: string;
  satuan?: string;
  formula?: string;
  polaritas?: string;
  baseline2025?: string;
  target2026?: string;
  monthlyTargets?: Record<string, string>;
  hasKpiSub?: boolean;
  kpiSubs?: Array<{ id?: string; name?: string; satuan?: string; polaritas?: string; monthlyTargets?: Record<string, string> }>;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function polarityClasses(polarity?: string) {
  switch (polarity?.trim().toLowerCase()) {
    case "maximize": return "border-blue-200 bg-blue-50 text-blue-800";
    case "minimize": return "border-orange-200 bg-orange-50 text-orange-800";
    case "stabilize": return "border-emerald-200 bg-emerald-50 text-emerald-800";
    default: return "border-slate-200 bg-slate-50 text-slate-700";
  }
}

export function KpiTargetText({ value }: { value?: string }) {
  const meta = resolveKpiColorBandMeta(value);
  return meta ? (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: meta.dot }} />
      {meta.label}
    </span>
  ) : <>{value || "—"}</>;
}

export function KpiMonthlyTargetDrawer({ item, year, children }: {
  item: TargetItem;
  year: string | number;
  children: React.ReactNode;
}) {
  const groups = item.hasKpiSub && item.kpiSubs?.length
    ? item.kpiSubs.map((sub, index) => ({
        key: sub.id || String(index),
        label: sub.name || `Sub KPI ${index + 1}`,
        unit: sub.satuan || item.satuan,
        polarity: sub.polaritas || item.polaritas,
        targets: sub.monthlyTargets,
      }))
    : [{ key: "kpi", label: item.kpi, unit: item.satuan, polarity: item.polaritas, targets: item.monthlyTargets }];
  const variables = [
    { label: "Perspektif", value: item.perspektif, tone: "bg-violet-50 text-violet-700 border-violet-200" },
    { label: "Satuan", value: item.satuan, tone: "bg-sky-50 text-sky-700 border-sky-200" },
    { label: "Formula", value: item.formula, tone: "bg-indigo-50 text-indigo-700 border-indigo-200" },
    { label: "Polaritas", value: item.polaritas, tone: polarityClasses(item.polaritas) },
    { label: "Baseline", value: item.baseline2025, tone: "bg-amber-50 text-amber-700 border-amber-200" },
  ];

  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <button type="button" onClick={(event) => event.stopPropagation()} className={`inline-flex items-center justify-center rounded-md border px-2 py-0.5 cursor-pointer hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${polarityClasses(item.polaritas)}`} aria-label={`Lihat monthly target ${item.kpi}`}>
          {children}
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-slate-950/40" />
        <Dialog.Content onClick={(event) => event.stopPropagation()} className="fixed inset-y-0 right-0 z-[81] flex w-full max-w-xl flex-col bg-white shadow-2xl focus:outline-none">
          <div className="border-b border-slate-200 px-6 py-5 pr-16">
            <span className="inline-flex rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-800">
              Info Target {year}
            </span>
            <Dialog.Title className="mt-3 text-lg font-bold text-[#1A284F]">Monthly Target</Dialog.Title>
            <Dialog.Description className="mt-1 text-sm text-slate-500">{item.kpi}</Dialog.Description>
            <Dialog.Close className="absolute right-5 top-5 rounded-lg p-2 text-slate-500 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600" aria-label="Close">
              <X className="h-5 w-5" />
            </Dialog.Close>
          </div>
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <div className={`rounded-xl border px-4 py-3 ${polarityClasses(item.polaritas)}`}>
              <p className="text-xs font-semibold">Target {year}</p>
              <p className="mt-1 text-base font-bold text-[#1A284F]">{item.target2026 || "—"}</p>
            </div>
            {groups.map((group) => (
              <section key={group.key} className="overflow-hidden rounded-xl border border-slate-200">
                <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
                  <h3 className="text-sm font-semibold text-[#1A284F]">{group.label}</h3>
                  {group.unit && <p className="mt-0.5 text-xs text-slate-500">{group.unit}</p>}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3">
                  {MONTHS.map((month) => {
                    const key = `${month}-${String(year).slice(-2)}`;
                    const value = group.targets?.[key];
                    return (
                      <div key={key} className={`border-b border-r px-4 py-3 ${polarityClasses(group.polarity)}`}>
                        <p className="text-xs text-slate-500">{key}</p>
                        <p className="mt-1 break-words text-sm font-semibold text-slate-800">{value == null || value === "" ? "—" : value}</p>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
            <section aria-label="Variabel KPI">
              <h3 className="mb-3 text-sm font-semibold text-[#1A284F]">Variabel KPI</h3>
              <div className="flex flex-wrap gap-2">
                {variables.map(({ label, value, tone }) => (
                  <div key={label} className={`rounded-lg border px-3 py-2 text-xs ${tone}`}>
                    <span className="font-medium opacity-75">{label}</span>
                    <span className="ml-1.5 font-semibold">{value || "—"}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
