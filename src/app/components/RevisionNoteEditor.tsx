import { useEffect, useRef, useState } from "react";
import { Bold, Eraser, GripHorizontal, Highlighter, Italic, List, ListFilter, ListOrdered, Underline } from "lucide-react";
import { nextRevisionListPrefix, revisionNoteFromHtml, revisionNotePlainText, revisionNoteToHtml } from "../utils/revisionNoteFormat";

const PREFIX = /^(\s*)(?:(\d+)([a-zA-Z]?)\.|([a-zA-Z])\.|([•*-]))\s+/;

export function hasRevisionText(value: string): boolean {
  return revisionNotePlainText(value).split("\n").some((line) => line.replace(PREFIX, "").trim().length > 0);
}

const TEXT_COLORS = [
  { label: "Hitam", value: "#1f2937" },
  { label: "Merah", value: "#b91c1c" },
  { label: "Biru", value: "#1d4ed8" },
  { label: "Hijau", value: "#047857" },
  { label: "Cokelat", value: "#92400e" },
];
const HIGHLIGHT_COLORS = [
  { label: "Kuning", value: "#fef08a" },
  { label: "Hijau", value: "#bbf7d0" },
  { label: "Biru", value: "#bfdbfe" },
  { label: "Merah muda", value: "#fecdd3" },
];

export function RevisionNoteEditor({ value, onChange, placeholder, rows = 4, autoFocus, id }: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  autoFocus?: boolean;
  id?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const savedSelection = useRef<Range | null>(null);
  const lastEmitted = useRef<string | null>(null);
  const drag = useRef<{ startY: number; startHeight: number } | null>(null);
  const [height, setHeight] = useState<number>();

  useEffect(() => {
    if (ref.current && value !== lastEmitted.current) {
      ref.current.innerHTML = revisionNoteToHtml(value);
      lastEmitted.current = value;
    }
  }, [value]);
  useEffect(() => { if (autoFocus) ref.current?.focus(); }, [autoFocus]);
  useEffect(() => {
    const captureSelection = () => {
      const selection = window.getSelection();
      if (selection?.rangeCount && ref.current?.contains(selection.getRangeAt(0).commonAncestorContainer)) {
        savedSelection.current = selection.getRangeAt(0).cloneRange();
      }
    };
    document.addEventListener("selectionchange", captureSelection);
    return () => document.removeEventListener("selectionchange", captureSelection);
  }, []);

  const resize = (nextHeight: number) => {
    const maxHeight = Math.max(96, window.innerHeight - 180);
    setHeight(Math.max(96, Math.min(maxHeight, nextHeight)));
  };
  const emit = () => {
    if (!ref.current) return;
    const next = revisionNoteFromHtml(ref.current.innerHTML);
    lastEmitted.current = next;
    onChange(next);
  };
  const rememberSelection = () => {
    const selection = window.getSelection();
    if (selection?.rangeCount && ref.current?.contains(selection.getRangeAt(0).commonAncestorContainer)) {
      savedSelection.current = selection.getRangeAt(0).cloneRange();
    }
  };
  const format = (command: string, argument?: string) => {
    const saved = savedSelection.current;
    ref.current?.focus();
    const selection = window.getSelection();
    if (selection && saved && ref.current?.contains(saved.commonAncestorContainer)) {
      selection.removeAllRanges();
      selection.addRange(saved);
    }
    const applied = document.execCommand(command, false, argument);
    if (!applied && command === "hiliteColor") document.execCommand("backColor", false, argument);
    rememberSelection();
    emit();
  };
  const list = (style: "number" | "letter" | "bullet") => {
    const selectedNode = savedSelection.current?.startContainer;
    const selectedElement = selectedNode instanceof Element ? selectedNode : selectedNode?.parentElement;
    const existingList = selectedElement?.closest("ol");
    if (style !== "bullet" && existingList && ref.current?.contains(existingList)) {
      if (style === "letter") existingList.setAttribute("type", "a");
      else existingList.removeAttribute("type");
      emit();
      return;
    }
    const editor = ref.current;
    if (!editor) return;
    const saved = savedSelection.current;
    editor.focus();
    const selection = window.getSelection();
    if (!selection) return;
    if (saved && editor.contains(saved.commonAncestorContainer)) {
      selection.removeAllRanges();
      selection.addRange(saved);
    }
    if (!selection.rangeCount) return;
    const range = selection.getRangeAt(0).cloneRange();
    range.collapse(true);
    const node = range.startContainer;
    let existingPrefixLength = 0;
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? "";
      const lineStart = text.lastIndexOf("\n", Math.max(0, range.startOffset - 1)) + 1;
      existingPrefixLength = text.slice(lineStart).match(PREFIX)?.[0].length ?? 0;
      range.setStart(node, lineStart);
      range.collapse(true);
    }
    const previous = document.createRange();
    previous.selectNodeContents(editor);
    previous.setEnd(range.startContainer, range.startOffset);
    const temp = document.createElement("div");
    temp.appendChild(previous.cloneContents());
    const prefix = nextRevisionListPrefix(revisionNotePlainText(revisionNoteFromHtml(temp.innerHTML)), style);
    if (existingPrefixLength) range.setEnd(node, range.startOffset + existingPrefixLength);
    selection.removeAllRanges();
    selection.addRange(range);
    document.execCommand("insertText", false, prefix);
    rememberSelection();
    emit();
  };
  const toolClass = "inline-flex items-center justify-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-white hover:text-[#1A284F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600";

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100">
      <div className="flex justify-center border-b border-gray-100 bg-slate-50">
        <button
          type="button"
          aria-label="Ubah tinggi catatan revisi; gunakan panah atas untuk memperbesar dan panah bawah untuk memperkecil"
          aria-keyshortcuts="ArrowUp ArrowDown"
          title="Tarik ke atas untuk memperbesar atau ke bawah untuk memperkecil"
          className="inline-flex touch-none cursor-ns-resize items-center gap-1 rounded-md px-4 py-1 text-[11px] font-medium text-slate-500 hover:bg-slate-200 hover:text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
          onPointerDown={(event) => {
            if (event.button !== 0 || !ref.current) return;
            drag.current = { startY: event.clientY, startHeight: ref.current.getBoundingClientRect().height };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => { if (drag.current) resize(drag.current.startHeight + drag.current.startY - event.clientY); }}
          onPointerUp={() => { drag.current = null; }}
          onPointerCancel={() => { drag.current = null; }}
          onLostPointerCapture={() => { drag.current = null; }}
          onKeyDown={(event) => {
            if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
            event.preventDefault();
            resize((ref.current?.getBoundingClientRect().height ?? 96) + (event.key === "ArrowUp" ? 32 : -32));
          }}
        >
          <GripHorizontal className="h-4 w-4" aria-hidden="true" /> Tarik ke atas atau ke bawah
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-1 border-b border-gray-100 bg-slate-50 px-2 py-1.5" role="toolbar" aria-label="Format catatan revisi">
        {([["number", "Angka", ListOrdered], ["letter", "Abjad", ListFilter], ["bullet", "Bullet", List]] as const).map(([style, label, Icon]) => (
          <button key={style} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => list(style)} className={toolClass} aria-label={`Buat poin ${label.toLowerCase()}`} title={`Buat poin ${label.toLowerCase()}`}><Icon className="h-3.5 w-3.5" /> {label}</button>
        ))}
        <span className="mx-1 h-5 w-px bg-slate-200" aria-hidden="true" />
        {([["bold", "Tebal", Bold], ["italic", "Miring", Italic], ["underline", "Garis bawah", Underline]] as const).map(([command, label, Icon]) => (
          <button key={command} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => format(command)} className={toolClass} aria-label={label} title={label}><Icon className="h-4 w-4" /></button>
        ))}
        <span className="mx-1 h-5 w-px bg-slate-200" aria-hidden="true" />
        <span className="text-[11px] font-medium text-slate-500">Warna teks</span>
        {TEXT_COLORS.map((color) => (
          <button key={color.value} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => format("foreColor", color.value)} className="m-0.5 h-5 w-5 rounded-full border border-slate-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600" style={{ backgroundColor: color.value }} aria-label={`Warna teks ${color.label}`} title={`Warna teks ${color.label}`} />
        ))}
        <span className="mx-1 h-5 w-px bg-slate-200" aria-hidden="true" />
        <Highlighter className="h-4 w-4 text-slate-500" aria-hidden="true" />
        <span className="text-[11px] font-medium text-slate-500">Highlight</span>
        {HIGHLIGHT_COLORS.map((color) => (
          <button key={color.value} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => format("hiliteColor", color.value)} className="m-0.5 h-5 w-5 rounded-full border border-slate-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600" style={{ backgroundColor: color.value }} aria-label={`Highlight ${color.label}`} title={`Highlight ${color.label}`} />
        ))}
        <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => format("removeFormat")} className={toolClass} aria-label="Hapus format pilihan" title="Hapus format pilihan"><Eraser className="h-4 w-4" /></button>
        <span className="ml-auto px-2 text-xs text-slate-500">Tekan Enter untuk baris baru atau point baru</span>
      </div>
      <div
        ref={ref}
        id={id}
        role="textbox"
        aria-label="Catatan revisi"
        aria-multiline="true"
        contentEditable
        suppressContentEditableWarning
        onInput={() => { rememberSelection(); emit(); }}
        onMouseUp={rememberSelection}
        onKeyUp={rememberSelection}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
          const selection = window.getSelection();
          const node = selection?.anchorNode;
          if (!selection?.isCollapsed || !node || node.nodeType !== Node.TEXT_NODE || node.parentElement?.closest("ol, ul")) return;
          const text = node.textContent ?? "";
          const offset = selection.anchorOffset;
          const lineStart = text.lastIndexOf("\n", Math.max(0, offset - 1)) + 1;
          const lineEnd = text.indexOf("\n", offset);
          const line = text.slice(lineStart, lineEnd < 0 ? text.length : lineEnd);
          const match = line.match(PREFIX);
          if (!match && ref.current?.contains(node)) {
            const before = document.createRange();
            before.selectNodeContents(ref.current);
            before.setEnd(node, offset);
            const temp = document.createElement("div");
            temp.appendChild(before.cloneContents());
            const prior = revisionNotePlainText(revisionNoteFromHtml(temp.innerHTML));
            const currentLine = prior.slice(prior.lastIndexOf("\n") + 1);
            const formattedMatch = currentLine.match(PREFIX);
            if (formattedMatch && currentLine.slice(formattedMatch[0].length).trim()) {
              const next = formattedMatch[2]
                ? formattedMatch[3] ? `${formattedMatch[2]}${String.fromCharCode(formattedMatch[3].charCodeAt(0) + 1)}. ` : `${Number(formattedMatch[2]) + 1}. `
                : formattedMatch[4] ? `${String.fromCharCode(formattedMatch[4].charCodeAt(0) + 1)}. ` : `${formattedMatch[5]} `;
              event.preventDefault();
              document.execCommand("insertText", false, `\n${formattedMatch[1]}${next}`);
              rememberSelection();
              emit();
              return;
            }
          }
          if (!match || offset < lineStart + match[0].length) return;
          if (!line.slice(match[0].length).trim()) {
            event.preventDefault();
            const range = document.createRange();
            range.setStart(node, lineStart);
            range.setEnd(node, lineStart + match[0].length);
            selection.removeAllRanges();
            selection.addRange(range);
            document.execCommand("delete");
            rememberSelection();
            emit();
            return;
          }
          const next = match[2]
            ? match[3] ? `${match[2]}${String.fromCharCode(match[3].charCodeAt(0) + 1)}. ` : `${Number(match[2]) + 1}. `
            : match[4] ? `${String.fromCharCode(match[4].charCodeAt(0) + 1)}. ` : `${match[5]} `;
          event.preventDefault();
          document.execCommand("insertText", false, `\n${match[1]}${next}`);
          rememberSelection();
          emit();
        }}
        onPaste={(event) => {
          event.preventDefault();
          document.execCommand("insertText", false, event.clipboardData.getData("text/plain"));
          rememberSelection();
          emit();
        }}
        onDrop={(event) => {
          event.preventDefault();
          document.execCommand("insertText", false, event.dataTransfer.getData("text/plain"));
          rememberSelection();
          emit();
        }}
        data-placeholder={placeholder}
        style={{ minHeight: rows * 24 + 24, ...(height === undefined ? {} : { height }) }}
        className="w-full overflow-y-auto whitespace-pre-wrap break-words bg-white px-4 py-3 text-sm text-gray-800 outline-none empty:before:text-gray-400 empty:before:content-[attr(data-placeholder)] [&_ol]:list-decimal [&_ol]:pl-6 [&_ol[type=a]]:list-[lower-alpha] [&_ul]:list-disc [&_ul]:pl-6"
      />
    </div>
  );
}
