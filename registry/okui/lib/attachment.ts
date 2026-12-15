// SPDX-License-Identifier: Apache-2.0
import type { IconData } from "@/lib/okui/icon-render";
import { FileCodeIcon } from "@/lib/okui/icons/file-code";
import { FileDocIcon } from "@/lib/okui/icons/file-doc";
import { FileIcon } from "@/lib/okui/icons/file";
import { FilePdfIcon } from "@/lib/okui/icons/file-pdf";
import { FilePptIcon } from "@/lib/okui/icons/file-ppt";
import { FileTxtIcon } from "@/lib/okui/icons/file-txt";
import { FileXlsIcon } from "@/lib/okui/icons/file-xls";
import { FileZipIcon } from "@/lib/okui/icons/file-zip";
import { ImageIcon } from "@/lib/okui/icons/image";
import { MusicIcon } from "@/lib/okui/icons/music";
import { VideoIcon } from "@/lib/okui/icons/video";

// What an attachment is, from its name and its media type: the icon, the short label and the size
// it is written with. No DOM here, so each can be tested on strings and numbers.

type AttachmentKind =
  | "image"
  | "audio"
  | "video"
  | "pdf"
  | "document"
  | "sheet"
  | "slides"
  | "archive"
  | "code"
  | "text"
  | "file";

const BY_EXTENSION: Record<string, AttachmentKind> = {
  png: "image",
  jpg: "image",
  jpeg: "image",
  gif: "image",
  webp: "image",
  avif: "image",
  svg: "image",
  heic: "image",
  bmp: "image",
  mp3: "audio",
  wav: "audio",
  m4a: "audio",
  ogg: "audio",
  flac: "audio",
  mp4: "video",
  mov: "video",
  webm: "video",
  mkv: "video",
  pdf: "pdf",
  doc: "document",
  docx: "document",
  odt: "document",
  rtf: "document",
  xls: "sheet",
  xlsx: "sheet",
  ods: "sheet",
  csv: "sheet",
  tsv: "sheet",
  ppt: "slides",
  pptx: "slides",
  odp: "slides",
  key: "slides",
  zip: "archive",
  rar: "archive",
  "7z": "archive",
  tar: "archive",
  gz: "archive",
  txt: "text",
  md: "text",
  log: "text",
  ts: "code",
  tsx: "code",
  js: "code",
  jsx: "code",
  json: "code",
  css: "code",
  html: "code",
  xml: "code",
  py: "code",
  rs: "code",
  php: "code",
  sql: "code",
  vue: "code",
  sh: "code",
  yml: "code",
  yaml: "code",
  toml: "code",
};

/** The extension of a file name, lowercased and without the dot, or `""`. */
function extensionOf(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "";
  const dot = base.lastIndexOf(".");
  return dot > 0 ? base.slice(dot + 1).toLowerCase() : "";
}

/** What kind of file it is. The media type is trusted first, then the extension. */
function attachmentKind(name: string, type?: string): AttachmentKind {
  const media = type?.toLowerCase() ?? "";
  if (media.startsWith("image/")) return "image";
  if (media.startsWith("audio/")) return "audio";
  if (media.startsWith("video/")) return "video";
  if (media === "application/pdf") return "pdf";
  return BY_EXTENSION[extensionOf(name)] ?? (media.startsWith("text/") ? "text" : "file");
}

/** The icon for a file, by its kind. */
function attachmentIcon(name: string, type?: string): IconData {
  switch (attachmentKind(name, type)) {
    case "image":
      return ImageIcon;
    case "audio":
      return MusicIcon;
    case "video":
      return VideoIcon;
    case "pdf":
      return FilePdfIcon;
    case "document":
      return FileDocIcon;
    case "sheet":
      return FileXlsIcon;
    case "slides":
      return FilePptIcon;
    case "archive":
      return FileZipIcon;
    case "code":
      return FileCodeIcon;
    case "text":
      return FileTxtIcon;
    default:
      return FileIcon;
  }
}

/** The extension as a short label (`PDF`), or `""` when the name has none. */
function attachmentLabel(name: string): string {
  return extensionOf(name).toUpperCase();
}

const UNITS = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"] as const;

/**
 * A size in bytes written in the unit that fits it (`2.4 MB`), in the page's language, with
 * Western digits in both, like every count in OKUI. Units are 1000 apart, as a file manager shows
 * them. A negative or non-finite size is `""`.
 */
function formatFileSize(bytes: number, locale = "en"): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "";
  let value = bytes;
  let unit = 0;
  while (value >= 1000 && unit < UNITS.length - 1) {
    value /= 1000;
    unit += 1;
  }
  return new Intl.NumberFormat(`${locale}-u-nu-latn`, {
    style: "unit",
    unit: UNITS[unit],
    unitDisplay: "short",
    maximumFractionDigits: unit === 0 || value >= 100 ? 0 : 1,
  }).format(value);
}

export { attachmentIcon, attachmentKind, attachmentLabel, extensionOf, formatFileSize };
export type { AttachmentKind };
