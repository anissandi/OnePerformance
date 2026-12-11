import React from "react";
import { REVISION_RICH_PREFIX, revisionNoteToHtml } from "../utils/revisionNoteFormat";

export function RevisionNoteText({ value }: { value: string }) {
  if (!value.startsWith(REVISION_RICH_PREFIX)) return <>{value}</>;
  return <span className="[&_ol]:list-decimal [&_ol]:pl-6 [&_ol[type=a]]:list-[lower-alpha] [&_ul]:list-disc [&_ul]:pl-6" dangerouslySetInnerHTML={{ __html: revisionNoteToHtml(value) }} />;
}
