// SPDX-License-Identifier: Apache-2.0
import type { IconData } from "@/lib/okui/icon-render";
import { FileCodeIcon } from "@/lib/okui/icons/file-code";
import { FileCssIcon } from "@/lib/okui/icons/file-css";
import { FileCsvIcon } from "@/lib/okui/icons/file-csv";
import { FileEditIcon } from "@/lib/okui/icons/file-edit";
import { FileHtmlIcon } from "@/lib/okui/icons/file-html";
import { FileJsIcon } from "@/lib/okui/icons/file-js";
import { FileJsonIcon } from "@/lib/okui/icons/file-json";
import { FileJsxIcon } from "@/lib/okui/icons/file-jsx";
import { FilePhpIcon } from "@/lib/okui/icons/file-php";
import { FilePyIcon } from "@/lib/okui/icons/file-py";
import { FileRsIcon } from "@/lib/okui/icons/file-rs";
import { FileSettingsIcon } from "@/lib/okui/icons/file-settings";
import { FileSqlIcon } from "@/lib/okui/icons/file-sql";
import { FileSvgIcon } from "@/lib/okui/icons/file-svg";
import { FileTsIcon } from "@/lib/okui/icons/file-ts";
import { FileTsxIcon } from "@/lib/okui/icons/file-tsx";
import { FileTxtIcon } from "@/lib/okui/icons/file-txt";
import { FileVueIcon } from "@/lib/okui/icons/file-vue";
import { FileXmlIcon } from "@/lib/okui/icons/file-xml";
import { TerminalIcon } from "@/lib/okui/icons/terminal";

// The icon of a file in a code block's header: by the extension of its name, else by its language,
// else the plain "file with code" icon. A language with no icon of its own reads as code, never as
// a missing picture. The keys are the names `languageName` gives a language.
const BY_NAME: Record<string, IconData> = {
  ts: FileTsIcon,
  typescript: FileTsIcon,
  mts: FileTsIcon,
  cts: FileTsIcon,
  tsx: FileTsxIcon,
  js: FileJsIcon,
  javascript: FileJsIcon,
  mjs: FileJsIcon,
  cjs: FileJsIcon,
  jsx: FileJsxIcon,
  json: FileJsonIcon,
  jsonc: FileJsonIcon,
  css: FileCssIcon,
  html: FileHtmlIcon,
  htm: FileHtmlIcon,
  xml: FileXmlIcon,
  svg: FileSvgIcon,
  python: FilePyIcon,
  py: FilePyIcon,
  rust: FileRsIcon,
  rs: FileRsIcon,
  php: FilePhpIcon,
  sql: FileSqlIcon,
  vue: FileVueIcon,
  csv: FileCsvIcon,
  md: FileTxtIcon,
  markdown: FileTxtIcon,
  txt: FileTxtIcon,
  text: FileTxtIcon,
  yaml: FileSettingsIcon,
  yml: FileSettingsIcon,
  toml: FileSettingsIcon,
  ini: FileSettingsIcon,
  env: FileSettingsIcon,
  dockerfile: FileSettingsIcon,
  diff: FileEditIcon,
  patch: FileEditIcon,
  bash: TerminalIcon,
  sh: TerminalIcon,
  zsh: TerminalIcon,
  shell: TerminalIcon,
  terminal: TerminalIcon,
  console: TerminalIcon,
  output: TerminalIcon,
  log: TerminalIcon,
  ansi: TerminalIcon,
};

/** The extension of a file name, lowercased and without the dot: `Dockerfile` and `.env` count as one. */
function extensionOf(filename: string | undefined) {
  const base = filename?.split("/").pop()?.toLowerCase();
  if (!base) return undefined;
  if (base === "dockerfile" || base === "makefile") return base;
  const dot = base.lastIndexOf(".");
  return dot === -1 ? undefined : base.slice(dot + 1);
}

/** The icon for a file name and a language, or the plain code-file icon when neither has one. */
export function fileIconOf(filename: string | undefined, language: string): IconData {
  const extension = extensionOf(filename);
  return (
    (extension ? BY_NAME[extension] : undefined) ??
    BY_NAME[language.toLowerCase().replace(/^\./, "")] ??
    FileCodeIcon
  );
}
