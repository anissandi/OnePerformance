import { ArrowRight } from "lucide-react";

type ApproverStage = { name?: string; status?: string; pending?: boolean };

function tone(stage: ApproverStage) {
  const status = (stage.status || "").toLowerCase();
  if (/approved|validated|assessed|checked|selesai|done/.test(status)) {
    return { className: "border-emerald-200 bg-emerald-50 text-emerald-800", label: stage.status };
  }
  if (stage.pending || /pending|revision|revisi|returned/.test(status)) {
    return { className: "border-amber-200 bg-amber-50 text-amber-800", label: stage.status || "Pending" };
  }
  return { className: "border-slate-200 bg-slate-50 text-slate-600", label: stage.status || "Menunggu" };
}

export function ApproverFlowTags({ ap1, ap2 }: { ap1: ApproverStage; ap2: ApproverStage }) {
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Status approver">
      {[ap1, ap2].map((stage, index) => {
        const meta = tone(stage);
        return (
          <span key={index} className="inline-flex items-center gap-2">
            {index === 1 && <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />}
            <span className={`inline-flex flex-wrap items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm ${meta.className}`}>
              <strong>AP{index + 1}</strong>
              <span>{stage.name || "Belum ditentukan"}</span>
              <span className="font-medium">· {meta.label}</span>
            </span>
          </span>
        );
      })}
    </div>
  );
}
