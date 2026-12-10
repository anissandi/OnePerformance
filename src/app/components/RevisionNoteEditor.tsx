import { useRef } from "react";
import { List, ListOrdered, ListFilter } from "lucide-react";

type ListStyle = "number" | "letter" | "bullet";
const PREFIX = /^(\s*)(?:(\d+)\.|([a-zA-Z])\.|([•*-]))\s+/;

export function hasRevisionText(value: string): boolean {
  return value.split("\n").some((line) => line.replace(PREFIX, "").trim().length > 0);
}

export function RevisionNoteEditor({
  value,
  onChange,
  placeholder,
  rows = 4,
  autoFocus,
  id,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  autoFocus?: boolean;
  id?: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const setCaret = (start: number, end = start) => {
    requestAnimationFrame(() => {
      ref.current?.focus();
      ref.current?.setSelectionRange(start, end);
    });
  };

  const applyList = (style: ListStyle) => {
    const input = ref.current;
    if (!input) return;
    const start = value.lastIndexOf("\n", Math.max(0, input.selectionStart - 1)) + 1;
    const endIndex = value.indexOf("\n", input.selectionEnd);
    const end = endIndex < 0 ? value.length : endIndex;
    const lines = value.slice(start, end).split("\n");
    const formatted = lines.map((line, index) => {
      const content = line.replace(PREFIX, "");
      const prefix = style === "number" ? `${index + 1}. ` : style === "letter" ? `${String.fromCharCode(97 + (index % 26))}. ` : "• ";
      return prefix + content;
    }).join("\n");
    onChange(value.slice(0, start) + formatted + value.slice(end));
    setCaret(start + formatted.length);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100">
      <div className="flex items-center gap-1 border-b border-gray-100 bg-slate-50 px-2 py-1.5" role="toolbar" aria-label="Format poin revisi">
        {([
          ["number", "Angka", ListOrdered],
          ["letter", "Huruf", ListFilter],
          ["bullet", "Bullet", List],
        ] as const).map(([style, label, Icon]) => (
          <button key={style} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => applyList(style)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-white hover:text-[#1A284F]" aria-label={`Buat poin ${label.toLowerCase()}`}>
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>
      <textarea
        ref={ref}
        id={id}
        aria-label="Catatan revisi"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
          const input = event.currentTarget;
          if (input.selectionStart !== input.selectionEnd) return;
          const start = input.selectionStart;
          const lineStart = value.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
          const lineEnd = value.indexOf("\n", start);
          const line = value.slice(lineStart, lineEnd < 0 ? value.length : lineEnd);
          const match = line.match(PREFIX);
          if (!match || start < lineStart + match[0].length) return;
          event.preventDefault();
          if (!line.slice(match[0].length).trim()) {
            onChange(value.slice(0, lineStart) + value.slice(lineStart + match[0].length));
            setCaret(lineStart);
            return;
          }
          const next = match[2]
            ? `${Number(match[2]) + 1}. `
            : match[3]
            ? `${String.fromCharCode(match[3].charCodeAt(0) + 1)}. `
            : `${match[4]} `;
          const insertion = `\n${match[1]}${next}`;
          onChange(value.slice(0, start) + insertion + value.slice(start));
          setCaret(start + insertion.length);
        }}
        placeholder={placeholder}
        rows={rows}
        autoFocus={autoFocus}
        className="block w-full resize-y bg-white px-4 py-3 text-sm text-gray-800 outline-none placeholder:text-gray-400"
      />
    </div>
  );
}
