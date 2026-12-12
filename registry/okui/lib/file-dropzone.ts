// SPDX-License-Identifier: Apache-2.0
//
// The parts of a File Dropzone that are not drawing: how a file is judged, how a size and a list of
// types read, and the queue that runs uploads with a limit, progress, retry and abort. Nothing here
// opens a file or runs its content; a file is only ever read for its name, its type and its size.

import { toNumerals, type Numerals } from "@/lib/okui/digits";
import type { FileDropzoneMessages } from "@/lib/okui/messages";

/** The kinds of file the list tells apart by icon. */
export type FileKind =
  | "image"
  | "video"
  | "audio"
  | "pdf"
  | "document"
  | "sheet"
  | "slides"
  | "archive"
  | "text"
  | "executable"
  | "other";

/** What the checks read of a file: a browser `File` or anything with its name, type and size. */
export type FileLike = { name: string; type: string; size: number };

const EXTENSIONS: Record<Exclude<FileKind, "other">, readonly string[]> = {
  image: [
    "png",
    "jpg",
    "jpeg",
    "jfif",
    "jpe",
    "gif",
    "webp",
    "avif",
    "svg",
    "bmp",
    "ico",
    "heic",
    "heif",
    "tif",
    "tiff",
    "apng",
    "jxl",
  ],
  video: ["mp4", "m4v", "mov", "webm", "mkv", "avi", "wmv", "mpeg", "mpg", "3gp", "ogv"],
  audio: ["mp3", "wav", "ogg", "oga", "m4a", "aac", "flac", "opus", "weba", "aiff", "aif"],
  pdf: ["pdf"],
  document: ["doc", "docx", "odt", "rtf", "pages"],
  sheet: ["xls", "xlsx", "ods", "csv", "tsv", "numbers"],
  slides: ["ppt", "pptx", "odp", "key"],
  archive: ["zip", "rar", "7z", "tar", "gz", "tgz", "bz2", "xz"],
  text: ["txt", "md", "json", "xml", "yaml", "yml", "log", "html", "css", "js", "ts"],
  // Programs and scripts a browser may be told is something harmless. They are never taken by a type
  // alone: only an `accept` list that names the extension lets one in.
  executable: [
    "exe",
    "bat",
    "cmd",
    "com",
    "scr",
    "msi",
    "ps1",
    "vbs",
    "vbe",
    "jar",
    "app",
    "apk",
    "dmg",
    "pkg",
    "sh",
    "wsf",
    "lnk",
    "hta",
    "cpl",
    "reg",
    "dll",
  ],
};

const KIND_OF_EXTENSION = new Map<string, FileKind>(
  (Object.entries(EXTENSIONS) as [FileKind, readonly string[]][]).flatMap(([kind, list]) =>
    list.map((extension) => [extension, kind] as const),
  ),
);

// The kinds a mismatch is judged on. A `.docx` that says it is a `text/plain` is odd but harmless;
// a picture that is really a program, a video or an archive is not.
const STRICT = new Set<FileKind>(["image", "video", "audio", "pdf", "archive", "executable"]);

/** The extension of a file name, lowercase and without the dot. Empty when it has none. */
export function extensionOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot <= 0 || dot === name.length - 1 ? "" : name.slice(dot + 1).toLowerCase();
}

function kindOfType(type: string): FileKind | undefined {
  const lower = type.toLowerCase();
  const family = lower.split("/")[0];
  if (family === "image" || family === "video" || family === "audio") return family;
  if (lower === "application/pdf") return "pdf";
  if (/zip|compressed|x-tar|gzip|x-7z|x-rar/.test(lower)) return "archive";
  if (/msword|wordprocessingml|opendocument\.text|rtf/.test(lower)) return "document";
  if (/ms-excel|spreadsheetml|opendocument\.spreadsheet|csv/.test(lower)) return "sheet";
  if (/ms-powerpoint|presentationml|opendocument\.presentation/.test(lower)) return "slides";
  if (family === "text" || lower === "application/json" || lower.endsWith("+xml")) return "text";
  if (/x-msdownload|x-msdos-program|x-sh$|x-executable|vnd\.android\.package/.test(lower)) {
    return "executable";
  }
  return undefined;
}

/** The kind of file, from its extension first and its type after: it picks the icon of a row. */
export function kindOf(file: FileLike): FileKind {
  const extension = extensionOf(file.name);
  const byExtension = extension ? KIND_OF_EXTENSION.get(extension) : undefined;
  return byExtension ?? kindOfType(file.type) ?? "other";
}

const tokensOf = (accept: string | readonly string[] | undefined): string[] =>
  (typeof accept === "string" ? accept.split(",") : [...(accept ?? [])])
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);

/**
 * Whether the name of a file agrees with the type the browser reports for it. A type is only what
 * the operating system guessed from the name, or what a script set, so a file is not taken as a
 * picture because it says `image/png` when it is called `photo.exe`. A program is never let in by a
 * type; any other file is refused only when its extension is plainly of another kind. An `accept`
 * list that names the extension (`.exe`, `.mp4`) lets that extension in.
 */
export function extensionAgrees(file: FileLike, accept: string | readonly string[] | undefined) {
  const tokens = tokensOf(accept);
  if (!tokens.length) return true;
  const extension = extensionOf(file.name);
  if (!extension || tokens.includes(`.${extension}`)) return true;
  const kind = KIND_OF_EXTENSION.get(extension);
  if (kind === "executable") return false;
  const type = file.type;
  if (!type) return true;
  const declared = kindOfType(type);
  if (!kind || !declared) return true;
  return kind === declared || !(STRICT.has(kind) || STRICT.has(declared));
}

/** Two files are the same file when their name, size and last change are. */
export const fileKey = (file: File) => `${file.name}\u0000${file.size}\u0000${file.lastModified}`;

// A picture is shown as a thumbnail when the browser can draw it and it is not huge: decoding a
// forty-megapixel photo for a 40px square is wasted work.
const PREVIEW_LIMIT = 25 * 1024 * 1024;
const PREVIEW_TYPES = /^image\/(png|jpe?g|gif|webp|avif|bmp|svg\+xml|x-icon)$/i;

/** Whether a file gets a thumbnail: a picture of a type browsers draw, within a sensible size. */
export function isPreviewable(file: FileLike): boolean {
  return PREVIEW_TYPES.test(file.type) && file.size <= PREVIEW_LIMIT && kindOf(file) === "image";
}

/** What `createFileValidator` reads each time a file arrives, so it always sees the latest props. */
export type ValidatorContext = {
  accept?: string | readonly string[];
  multiple: boolean;
  allowDuplicates: boolean;
  maxTotalSize?: number;
  /** The files held now. */
  current: () => readonly File[];
  /** The check of the project, which runs last. */
  custom?: (file: File, batch: { accepted: readonly File[] }) => string | null | undefined | void;
};

/**
 * The `validate` a FileInput takes, with the checks it does not have: an extension that disagrees
 * with the type, a file that is already there, and a total size. The first that fails is the reason;
 * a reason of the project's own comes last. The reasons are `file-type`, `duplicate` and
 * `total-too-large`.
 */
export function createFileValidator(context: () => ValidatorContext) {
  return (file: File, batch: { accepted: readonly File[] }): string | null | undefined => {
    const { accept, multiple, allowDuplicates, maxTotalSize, current, custom } = context();
    if (!extensionAgrees(file, accept)) return "file-type";
    // Without `multiple` a new file replaces the current one, so only the batch can hold a twin.
    const held = multiple ? current() : [];
    if (!allowDuplicates) {
      const key = fileKey(file);
      if ([...held, ...batch.accepted].some((other) => fileKey(other) === key)) return "duplicate";
    }
    if (maxTotalSize !== undefined) {
      const total = [...held, ...batch.accepted].reduce(
        (sum, other) => sum + other.size,
        file.size,
      );
      if (total > maxTotalSize) return "total-too-large";
    }
    const own = custom?.(file, batch);
    return typeof own === "string" && own ? own : null;
  };
}

/** The limits a rejection message names. */
export type Limits = {
  maxSize?: number;
  minSize?: number;
  maxFiles?: number;
  maxTotalSize?: number;
  multiple: boolean;
};

/**
 * The reasons a file was refused, in the words of the page. The built-in reasons have text of their
 * own, and a reason a project's `validate` returned is shown as it wrote it.
 */
export function describeReasons(
  reasons: readonly string[],
  limits: Limits,
  messages: FileDropzoneMessages,
  size: (bytes: number) => string,
): string {
  const words = reasons.map((reason) => {
    switch (reason) {
      case "file-type":
        return messages.reasons.type;
      case "file-too-large":
        return limits.maxSize === undefined
          ? messages.reasons.type
          : messages.reasons.tooLarge(size(limits.maxSize));
      case "file-too-small":
        return limits.minSize === undefined
          ? messages.reasons.type
          : messages.reasons.tooSmall(size(limits.minSize));
      case "too-many-files":
        return messages.reasons.tooMany(limits.multiple ? (limits.maxFiles ?? 1) : 1);
      case "duplicate":
        return messages.reasons.duplicate;
      case "total-too-large":
        return limits.maxTotalSize === undefined
          ? messages.reasons.type
          : messages.reasons.total(size(limits.maxTotalSize));
      default:
        return reason;
    }
  });
  return messages.join([...new Set(words)]);
}

const SIZE_UNITS = ["b", "kb", "mb", "gb", "tb"] as const;

/**
 * A size for people: `1.5 MB`, with the unit in the language of the page. Digits are Western unless
 * `numerals` says otherwise, and a step is 1024.
 */
export function formatBytes(
  bytes: number,
  locale: "ar" | "en",
  units: FileDropzoneMessages["units"],
  numerals?: Numerals,
): string {
  let value = Number.isFinite(bytes) ? Math.max(0, bytes) : 0;
  let index = 0;
  while (value >= 1024 && index < SIZE_UNITS.length - 1) {
    value /= 1024;
    index += 1;
  }
  const digits = index === 0 || value >= 10 ? 0 : 1;
  // 1023.96 KB rounds to 1024 KB, which is 1 MB.
  if (index < SIZE_UNITS.length - 1 && Number(value.toFixed(digits)) >= 1024) {
    value /= 1024;
    index += 1;
  }
  const rounded = new Intl.NumberFormat(`${locale}-u-nu-latn`, {
    maximumFractionDigits: index === 0 || value >= 10 ? 0 : 1,
    useGrouping: false,
  }).format(value);
  const text = numerals ? toNumerals(rounded, numerals) : rounded;
  const shown = numerals === "arabic" ? text.replace(".", "٫") : text;
  return `${shown} ${units[SIZE_UNITS[index]!]}`;
}

/** The text of a percent, written in the digits asked for. */
export const formatPercent = (percent: number, numerals?: Numerals) => {
  const text = `${Math.round(percent)}%`;
  return numerals ? toNumerals(text, numerals) : text;
};

const MIME_NAMES: Record<string, string> = {
  "application/pdf": "PDF",
  "application/zip": "ZIP",
  "application/json": "JSON",
  "text/csv": "CSV",
  "text/plain": "TXT",
  "application/msword": "DOC",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
  "application/vnd.ms-excel": "XLS",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "XLSX",
  "application/vnd.ms-powerpoint": "PPT",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "PPTX",
  "image/svg+xml": "SVG",
  "image/jpeg": "JPG",
};

const MAX_TYPES = 5;

/**
 * The words that say what an `accept` list takes, in the language of the page: `.pdf` is PDF,
 * `image/*` is images, `image/png` is PNG. An empty list means anything goes and says nothing.
 */
export function acceptLabels(
  accept: string | readonly string[] | undefined,
  messages: FileDropzoneMessages,
): string[] {
  const labels: string[] = [];
  for (const token of tokensOf(accept)) {
    if (token === "*" || token === "*/*") return [];
    let label: string | undefined;
    if (token.startsWith(".")) label = token.slice(1).toUpperCase();
    else if (token === "image/*") label = messages.kinds.image;
    else if (token === "video/*") label = messages.kinds.video;
    else if (token === "audio/*") label = messages.kinds.audio;
    else if (token === "text/*") label = messages.kinds.text;
    else if (token.endsWith("/*")) label = undefined;
    else
      label =
        MIME_NAMES[token] ??
        token
          .split("/")[1]
          ?.split("+")[0]
          ?.replace(/^(x-|vnd\.)/, "")
          .toUpperCase();
    if (label && !labels.includes(label)) labels.push(label);
  }
  return labels.length > MAX_TYPES ? [...labels.slice(0, MAX_TYPES), "…"] : labels;
}

/** A name cut to fit in a sentence, keeping its extension: `quarterly-rep….pdf`. */
export function shortName(name: string, max = 28): string {
  const chars = [...name];
  if (chars.length <= max) return name;
  const extension = extensionOf(name);
  const tail = extension && extension.length <= 6 ? `.${extension}` : "";
  const head = chars.slice(0, Math.max(4, max - 1 - tail.length)).join("");
  return `${head}…${tail}`;
}

/** The names of the files in a sentence: two by name, or the first and how many more. */
export function nameList(names: readonly string[], messages: FileDropzoneMessages): string {
  if (names.length <= 2) return messages.join(names.map((name) => shortName(name)));
  return `${shortName(names[0]!)} ${messages.announce.more(names.length - 1)}`;
}

// ----- Uploads -----

const ids = new WeakMap<File, string>();
let counter = 0;

/** A stable id for a file, the same wherever the row is read. */
export function fileId(file: File): string {
  let id = ids.get(file);
  if (!id) {
    counter += 1;
    id = `okui-file-${counter}`;
    ids.set(file, id);
  }
  return id;
}

/** Where a file is in its upload. */
export type UploadStatus = "pending" | "uploading" | "done" | "error";

/** One row of the list, as the upload code and `onItemsChange` see it. */
export type DropzoneItem = {
  id: string;
  name: string;
  size: number;
  status?: UploadStatus;
  /** The upload so far, from 0 to 100. */
  progress?: number;
  /** Why it failed, in the words of the upload code. */
  error?: string;
  /** The file, for a row the person added. A row from `defaultItems` has none. */
  file?: File;
  /** A thumbnail address, for a row from `defaultItems` that is a picture. */
  preview?: string;
  /** Whether a failed row offers Retry. Always true for a row with a file. */
  retryable?: boolean;
};

/** What the upload code is given besides the row. */
export type UploadOptions = {
  /** Reports how much is sent, from 0 to 100. */
  onProgress: (percent: number) => void;
  /** Aborts when the row is removed or its upload canceled. Pass it to `fetch` or an XHR. */
  signal: AbortSignal;
};

/** Sends one file. Resolve when it is stored; reject with an `Error` whose message says why not. */
export type Uploader = (
  item: DropzoneItem & { file: File },
  options: UploadOptions,
) => Promise<unknown>;

/** What happened in the queue that a screen reader may be told. */
export type UploadEvent = { type: "idle"; done: DropzoneItem[]; failed: DropzoneItem[] };

type Entry = DropzoneItem & { file: File; status: UploadStatus; progress: number; queued: boolean };

export type UploadQueueOptions = {
  /** The uploader, read when a file starts, so it is always the latest one. */
  upload: () => Uploader | undefined;
  /** How many run at once. */
  maxConcurrent: () => number;
  /** Whether a file starts as soon as it arrives. Otherwise it waits for `start()`. */
  autoStart: () => boolean;
  /** Tells that the queue went quiet after finishing some files. */
  emit?: (event: UploadEvent) => void;
};

const EMPTY: readonly DropzoneItem[] = Object.freeze([]);

/**
 * Runs uploads with a limit on how many go at once. Rows keep their order, a row that fails stays
 * and can be retried, and removing a row aborts it. It is a store: `subscribe` and `getSnapshot`
 * work with `useSyncExternalStore`, and the snapshot changes identity only when something changed.
 */
export function createUploadQueue(options: UploadQueueOptions) {
  const entries = new Map<File, Entry>();
  const controllers = new Map<File, AbortController>();
  const listeners = new Set<() => void>();
  let snapshot: readonly DropzoneItem[] = EMPTY;
  let doneSince: Entry[] = [];
  let failedSince: Entry[] = [];

  const strip = ({ queued: _queued, ...item }: Entry): DropzoneItem => item;

  const publish = () => {
    snapshot = entries.size ? [...entries.values()].map((entry) => ({ ...strip(entry) })) : EMPTY;
    listeners.forEach((listener) => listener());
  };

  const update = (file: File, patch: Partial<Entry>) => {
    const entry = entries.get(file);
    if (entry) entries.set(file, { ...entry, ...patch });
  };

  const settle = () => {
    const busy = [...entries.values()].some(
      (entry) => entry.status === "uploading" || (entry.status === "pending" && entry.queued),
    );
    if (busy || (!doneSince.length && !failedSince.length)) return;
    const done = doneSince;
    const failed = failedSince;
    doneSince = [];
    failedSince = [];
    options.emit?.({ type: "idle", done: done.map(strip), failed: failed.map(strip) });
  };

  const run = (entry: Entry) => {
    const upload = options.upload();
    if (!upload) return;
    const { file } = entry;
    const controller = new AbortController();
    controllers.set(file, controller);
    update(file, { status: "uploading", progress: 0, error: undefined });
    const alive = () =>
      entries.has(file) && controllers.get(file) === controller && !controller.signal.aborted;
    const onProgress = (percent: number) => {
      if (!alive() || !Number.isFinite(percent)) return;
      const next = Math.min(100, Math.max(0, Math.round(percent)));
      const current = entries.get(file);
      if (current?.status === "uploading" && current.progress !== next) {
        update(file, { progress: next });
        publish();
      }
    };
    const item = strip(entries.get(file)!) as DropzoneItem & { file: File };
    new Promise<unknown>((resolve) =>
      resolve(upload(item, { onProgress, signal: controller.signal })),
    ).then(
      () => {
        if (!alive()) return;
        controllers.delete(file);
        update(file, { status: "done", progress: 100, error: undefined });
        doneSince.push(entries.get(file)!);
        publish();
        schedule();
      },
      (reason: unknown) => {
        if (!alive()) return;
        controllers.delete(file);
        const message =
          reason instanceof Error ? reason.message : typeof reason === "string" ? reason : "";
        update(file, { status: "error", error: message || undefined });
        failedSince.push(entries.get(file)!);
        publish();
        schedule();
      },
    );
  };

  function schedule() {
    const limit = Math.max(1, options.maxConcurrent());
    let running = [...entries.values()].filter((entry) => entry.status === "uploading").length;
    for (const entry of [...entries.values()]) {
      if (running >= limit) break;
      if (entry.status === "pending" && entry.queued) {
        run(entry);
        running += 1;
      }
    }
    publish();
    settle();
  }

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    getSnapshot: () => snapshot,
    getServerSnapshot: () => EMPTY,

    /** Makes the queue hold exactly these files: new ones join as pending, absent ones are aborted. */
    sync(files: readonly File[]) {
      let changed = false;
      for (const file of [...entries.keys()]) {
        if (!files.includes(file)) {
          controllers.get(file)?.abort();
          controllers.delete(file);
          entries.delete(file);
          changed = true;
        }
      }
      for (const file of files) {
        if (!entries.has(file)) {
          entries.set(file, {
            id: fileId(file),
            name: file.name,
            size: file.size,
            file,
            status: "pending",
            progress: 0,
            retryable: true,
            queued: options.autoStart(),
          });
          changed = true;
        }
      }
      // Order follows the list, which the controller may have reordered.
      const ordered = files
        .filter((file) => entries.has(file))
        .map((file) => [file, entries.get(file)!] as const);
      entries.clear();
      ordered.forEach(([file, entry]) => entries.set(file, entry));
      if (changed) schedule();
    },

    /** Starts every file that is waiting. For a queue that does not start by itself. */
    start() {
      for (const [file, entry] of entries)
        if (entry.status === "pending") entries.set(file, { ...entry, queued: true });
      schedule();
    },

    /** Runs a failed file again from the start. */
    retry(file: File) {
      const entry = entries.get(file);
      if (!entry || entry.status !== "error") return;
      entries.set(file, {
        ...entry,
        status: "pending",
        progress: 0,
        error: undefined,
        queued: true,
      });
      schedule();
    },

    /** Aborts everything that is running and forgets every file. */
    clear() {
      controllers.forEach((controller) => controller.abort());
      controllers.clear();
      const had = entries.size > 0;
      entries.clear();
      doneSince = [];
      failedSince = [];
      if (had) publish();
    },
  };
}

export type UploadQueue = ReturnType<typeof createUploadQueue>;

/** What `xhrUpload` takes besides the file. */
export type XhrUploadOptions = UploadOptions & {
  /** The HTTP method. `POST` by default. */
  method?: string;
  /** The name of the form field that holds the file. `file` by default. */
  field?: string;
  /** More form fields, sent before the file. */
  fields?: Record<string, string>;
  headers?: Record<string, string>;
  withCredentials?: boolean;
};

/** A failed `xhrUpload`: the HTTP status, or 0 when the request never got an answer. */
export type XhrUploadError = Error & { status: number };

/**
 * Sends a file as `multipart/form-data` with an `XMLHttpRequest`, which is what reports how much of
 * the body has gone (`fetch` does not). It reports progress, aborts with the signal, and rejects on a
 * network error or a status outside 2xx, with an error that has `status` and no text of its own, so
 * the row shows the wording of the page. It resolves with the response body as text.
 */
export function xhrUpload(url: string, file: File, options: XhrUploadOptions): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const request = new XMLHttpRequest();
    const fail = (status: number) =>
      reject(Object.assign(new Error(""), { status }) as XhrUploadError);
    request.open(options.method ?? "POST", url);
    request.withCredentials = options.withCredentials ?? false;
    for (const [name, value] of Object.entries(options.headers ?? {}))
      request.setRequestHeader(name, value);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0)
        options.onProgress((event.loaded / event.total) * 100);
    };
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) {
        options.onProgress(100);
        resolve(request.responseText);
      } else fail(request.status);
    };
    request.onerror = () => fail(0);
    request.ontimeout = () => fail(0);
    request.onabort = () => reject(new DOMException("Aborted", "AbortError"));
    if (options.signal.aborted) return request.abort();
    options.signal.addEventListener("abort", () => request.abort(), { once: true });
    const body = new FormData();
    for (const [name, value] of Object.entries(options.fields ?? {})) body.append(name, value);
    body.append(options.field ?? "file", file, file.name);
    request.send(body);
  });
}
