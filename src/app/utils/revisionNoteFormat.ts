export const REVISION_RICH_PREFIX = "[[ONE_REVISION_RICH_V1]]";

/** Numbered parent, alphabetic child and bullet prefixes for plain-text lists. */
export function nextRevisionListPrefix(before: string, style: "number" | "letter" | "bullet"): string {
  if (style === "bullet") return "• ";
  const matches = Array.from(before.matchAll(/(?:^|\n)\s*(\d+)([a-z])?\.\s/gi));
  const last = matches[matches.length - 1];
  const parent = last ? Number(last[1]) : 0;
  if (style === "number") return `${parent + 1}. `;
  const current = parent || 1;
  const previousLetter = [...matches].reverse().find((entry) => Number(entry[1]) === current && entry[2])?.[2]?.toLowerCase();
  const next = previousLetter && previousLetter < "z" ? String.fromCharCode(previousLetter.charCodeAt(0) + 1) : "a";
  return `${current}${next}. `;
}
const COLORS: Record<string, string> = {
  "#1f2937": "#1f2937", "rgb(31, 41, 55)": "#1f2937",
  "#b91c1c": "#b91c1c", "rgb(185, 28, 28)": "#b91c1c",
  "#1d4ed8": "#1d4ed8", "rgb(29, 78, 216)": "#1d4ed8",
  "#047857": "#047857", "rgb(4, 120, 87)": "#047857",
  "#92400e": "#92400e", "rgb(146, 64, 14)": "#92400e",
  "#fef08a": "#fef08a", "rgb(254, 240, 138)": "#fef08a",
  "#bbf7d0": "#bbf7d0", "rgb(187, 247, 208)": "#bbf7d0",
  "#bfdbfe": "#bfdbfe", "rgb(191, 219, 254)": "#bfdbfe",
  "#fecdd3": "#fecdd3", "rgb(254, 205, 211)": "#fecdd3",
};

const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Only the editor's formatting is permitted; user-provided HTML is never rendered directly. */
export function sanitizeRevisionHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const walk = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return escapeHtml(node.textContent ?? "");
    if (node.nodeType !== Node.ELEMENT_NODE) return "";
    const element = node as HTMLElement;
    const tag = element.tagName.toLowerCase();
    if (["script", "style", "iframe", "object", "svg", "math"].includes(tag)) return "";
    const children = Array.from(element.childNodes).map(walk).join("");
    if (tag === "br") return "<br>";
    if (["b", "strong", "i", "em", "u", "ol", "ul", "li", "div", "p"].includes(tag)) {
      const type = tag === "ol" && element.getAttribute("type") === "a" ? ' type="a"' : "";
      return `<${tag}${type}>${children}</${tag}>`;
    }
    if (tag === "span" || tag === "font") {
      const foreground = COLORS[(element.style.color || element.getAttribute("color") || "").toLowerCase()];
      const background = COLORS[element.style.backgroundColor.toLowerCase()];
      const bold = element.style.fontWeight === "bold" || Number(element.style.fontWeight) >= 600;
      const italic = element.style.fontStyle === "italic";
      const underline = `${element.style.textDecoration} ${element.style.textDecorationLine}`.includes("underline");
      const styles = [
        foreground && `color:${foreground}`,
        background && `background-color:${background}`,
        bold && "font-weight:bold",
        italic && "font-style:italic",
        underline && "text-decoration:underline",
      ].filter(Boolean).join(";");
      return styles ? `<span style="${styles}">${children}</span>` : children;
    }
    return children;
  };
  return Array.from(doc.body.childNodes).map(walk).join("");
}

export function revisionNoteToHtml(value: string): string {
  if (value.startsWith(REVISION_RICH_PREFIX)) return sanitizeRevisionHtml(value.slice(REVISION_RICH_PREFIX.length));
  return escapeHtml(value).replace(/\n/g, "<br>");
}

function htmlToPlainText(safe: string): string {
  const doc = new DOMParser().parseFromString(safe, "text/html");
  const plain = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
    if (node.nodeType !== Node.ELEMENT_NODE) return "";
    const tag = (node as HTMLElement).tagName.toLowerCase();
    if (tag === "br") return "\n";
    const children = Array.from(node.childNodes).map(plain).join("");
    if (tag === "li") {
      const parent = (node as HTMLElement).parentElement;
      const index = parent ? Array.from(parent.children).indexOf(node as Element) : 0;
      const prefix = parent?.tagName.toLowerCase() === "ol"
        ? parent.getAttribute("type") === "a" ? `${String.fromCharCode(97 + index)}. ` : `${index + 1}. `
        : "• ";
      return `\n${prefix}${children}`;
    }
    return ["div", "p"].includes(tag) ? (children === "\n" ? "\n" : `\n${children}`) : children;
  };
  return Array.from(doc.body.childNodes).map(plain).join("").replace(/^\n/, "");
}

export function revisionNoteFromHtml(html: string): string {
  const safe = sanitizeRevisionHtml(html);
  const text = htmlToPlainText(safe);
  if (!/<(?:b|strong|i|em|u|span|ol|ul|li)(?:\s|>)/i.test(safe)) return text;
  return REVISION_RICH_PREFIX + safe;
}

export function revisionNotePlainText(value: string): string {
  if (!value.startsWith(REVISION_RICH_PREFIX)) return value;
  return htmlToPlainText(revisionNoteToHtml(value));
}
