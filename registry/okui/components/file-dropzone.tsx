// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  createFileInputController,
  relativePath,
} from "@ui-sdk/react/file-input";
import type {
  FileInputChange,
  FileInputController,
  FileInputValueChangeDetails,
  FileRejection,
} from "@ui-sdk/react/file-input";
import { Progress, ProgressIndicator, ProgressTrack } from "@ui-sdk/react/progress";
import * as React from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/okui/button";
import { Icon, SourceIcon, type IconSource } from "@/components/okui/icon";
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { toNumerals, type Numerals } from "@/lib/okui/digits";
import {
  acceptLabels,
  createFileValidator,
  createUploadQueue,
  describeReasons,
  fileId,
  formatBytes,
  formatPercent,
  isPreviewable,
  kindOf,
  nameList,
  type DropzoneItem,
  type FileKind,
  type UploadEvent,
  type UploadStatus,
  type Uploader,
} from "@/lib/okui/file-dropzone";
import { useFeedback } from "@/lib/okui/feedback";
import type { IconData } from "@/lib/okui/icon-render";
import { AlertIcon } from "@/lib/okui/icons/alert";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";
import { CloseIcon } from "@/lib/okui/icons/close";
import { CloudUploadIcon } from "@/lib/okui/icons/cloud-upload";
import { DownloadIcon } from "@/lib/okui/icons/download";
import { FileIcon } from "@/lib/okui/icons/file";
import { FileDocIcon } from "@/lib/okui/icons/file-doc";
import { FilePdfIcon } from "@/lib/okui/icons/file-pdf";
import { FilePptIcon } from "@/lib/okui/icons/file-ppt";
import { FileTxtIcon } from "@/lib/okui/icons/file-txt";
import { FileXlsIcon } from "@/lib/okui/icons/file-xls";
import { FileZipIcon } from "@/lib/okui/icons/file-zip";
import { FolderUploadIcon } from "@/lib/okui/icons/folder-upload";
import { ImageIcon } from "@/lib/okui/icons/image";
import { MusicIcon } from "@/lib/okui/icons/music";
import { RefreshIcon } from "@/lib/okui/icons/refresh";
import { VideoIcon } from "@/lib/okui/icons/video";
import { cn } from "@/lib/utils";

type Size = "sm" | "default" | "lg";

/** One row of the list: a file being added or uploaded, or an earlier upload given as `defaultItems`. */
export type FileDropzoneItem = DropzoneItem;
export type FileDropzoneStatus = UploadStatus;
/** Sends one file. Report progress, resolve when it is stored, reject with an `Error` to say why not. */
export type FileDropzoneUploader = Uploader;

/** What `apiRef` gives: the zone's own controls, for a button of yours elsewhere on the page. */
export type FileDropzoneApi = {
  /** Opens the file picker. Browsers only allow it during a press or a key. */
  open: () => void;
  /** Starts the files that wait, when `autoUpload` is off. */
  start: () => void;
  /** Removes every file and aborts what is running. */
  clear: () => void;
  focus: () => void;
  getFiles: () => readonly File[];
};

// The class names are written out in full: Tailwind finds classes by reading the source.
//
// The zone is one box that is also the drop target. Inside it the only control is the trigger, a
// real button, stretched over the whole box so that a press anywhere opens the picker. The box shows
// the focus, since the button inside has nothing of its own to draw it on.
const BOX = [
  "group/dz ok-text relative isolate flex w-full min-w-0 border text-foreground outline-transparent select-none",
  "[--ok-edge:var(--border-strong,var(--border))]",
  "transition-[border-color,background-color,outline-color] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "data-disabled:cursor-not-allowed data-disabled:opacity-50",
  "has-[[aria-invalid=true],[data-invalid]]:border-destructive has-[[aria-invalid=true],[data-invalid]]:[--ok-ring-color:var(--destructive)] has-[[aria-invalid=true],[data-invalid]]:[--ok-mark-share:100%]",
  // What a drag is about to do is said by the edge turning solid, a fill and the words, not by color alone.
  "data-drag-accept:border-solid data-drag-accept:border-foreground data-drag-accept:bg-foreground/10",
  "data-drag-reject:border-solid data-drag-reject:border-destructive data-drag-reject:bg-destructive/10",
].join(" ");

// The two looks every field has: a soft one is a tint of the text color with a dashed edge that is
// clear until a drag or the focus draws it, and a bare one is the content alone.
// Hovering washes the zone, as it does a control: a quiet overlay, and a deeper one while pressed.
const WASH =
  "ok-hover [--ok-hover-overlay:var(--ok-hover-quiet)] [--ok-press-overlay:var(--ok-press-quiet)]";
const VARIANT: Record<FieldVariant, string> = {
  soft: `border-dashed border-transparent bg-muted data-filled:bg-muted ${WASH}`,
  bare: `border-dashed border-transparent bg-transparent ${WASH}`,
};

// The focus is the edge in the ring color, solid, on every look. `focusRing` adds the soft halo.
const FOCUS_QUIET =
  "has-[[data-dz-trigger]:focus-visible]:border-solid has-[[data-dz-trigger]:focus-visible]:border-(--ok-ring-color)";
const FOCUS_RING =
  "has-[[data-dz-trigger]:focus-visible]:outline-(length:--ok-ring-width) has-[[data-dz-trigger]:focus-visible]:outline-solid has-[[data-dz-trigger]:focus-visible]:outline-(--ok-ring-color)/25 has-[[data-dz-trigger]:focus-visible]:outline-offset-0";

// The padding of a full zone is a step of `--ok-space-inset-*`, and its gap a step of the scale.
const FULL_SIZE: Record<
  Size,
  { box: string; gap: string; icon: string; iconSize: number; title: string; hint: string }
> = {
  sm: {
    box: "flex-col items-center justify-center rounded-(--ok-radius-surface) p-(--ok-space-inset-md) text-center",
    gap: "gap-1.5",
    icon: "size-9",
    iconSize: 18,
    title: "text-sm",
    hint: "text-xs",
  },
  default: {
    box: "flex-col items-center justify-center rounded-(--ok-radius-surface) p-(--ok-space-inset-lg) text-center",
    gap: "gap-2",
    icon: "size-11",
    iconSize: 22,
    title: "text-sm",
    hint: "text-xs",
  },
  lg: {
    box: "flex-col items-center justify-center rounded-(--ok-radius-surface) p-[calc(var(--ok-space-inset-xl)*1.25)] text-center",
    gap: "gap-3",
    icon: "size-14",
    iconSize: 28,
    title: "text-base",
    hint: "text-sm",
  },
};

// A compact zone is as tall as a field of the same size, with the button inside it 3px from the edge
// all round, and its corners the field's less that space and the edge, so the two share a center.
const COMPACT_SIZE: Record<
  Size,
  { box: string; button: "sm" | "default" | "lg"; style: React.CSSProperties; text: string }
> = {
  sm: {
    box: "min-h-(--ok-control-sm) flex-row items-center gap-3 rounded-(--ok-radius-control-sm) p-0.75 pe-3",
    button: "sm",
    style: {
      height: "calc(var(--ok-control-sm) - 8px)",
      borderRadius: "max(2px, calc(var(--ok-radius-control-sm) - 4px))",
    },
    text: "text-xs",
  },
  default: {
    box: "min-h-(--ok-control-md) flex-row items-center gap-3 rounded-(--ok-radius-control) p-0.75 pe-3",
    button: "default",
    style: {
      height: "calc(var(--ok-control-md) - 8px)",
      borderRadius: "max(2px, calc(var(--ok-radius-control) - 4px))",
    },
    text: "text-sm",
  },
  lg: {
    box: "min-h-(--ok-control-lg) flex-row items-center gap-3 rounded-(--ok-radius-control-lg) p-0.75 pe-3",
    button: "lg",
    style: {
      height: "calc(var(--ok-control-lg) - 8px)",
      borderRadius: "max(2px, calc(var(--ok-radius-control-lg) - 4px))",
    },
    text: "text-sm",
  },
};

// The trigger of a full zone has no look of its own: it is the words and the icon, and a layer over
// the whole box that takes the press. The focus is drawn on the box.
const TRIGGER_FULL =
  "ok-text flex cursor-pointer flex-col items-center border-0 bg-transparent p-0 text-inherit outline-none after:absolute after:inset-0 focus-visible:outline-none disabled:cursor-not-allowed";

const ICON_BOX =
  "grid shrink-0 place-items-center rounded-(--ok-radius-control) bg-foreground/10 text-muted-foreground motion-safe:transition-[transform,background-color,color] motion-safe:duration-(--ok-dur-hover)";

const KIND_ICON: Record<FileKind, IconData> = {
  image: ImageIcon,
  video: VideoIcon,
  audio: MusicIcon,
  pdf: FilePdfIcon,
  document: FileDocIcon,
  sheet: FileXlsIcon,
  slides: FilePptIcon,
  archive: FileZipIcon,
  text: FileTxtIcon,
  executable: FileIcon,
  other: FileIcon,
};

// A row has an edge in the strong border color and the page behind it, so it reads on the zone's
// fill as well as on the page. An error turns the edge red.
const ROW =
  "ok-focus-ring flex min-w-0 list-none items-center gap-3 rounded-(--ok-radius-control) border border-(--ok-edge) bg-background p-2 [--ok-edge:var(--border-strong,var(--border))] has-[[data-status=error]]:border-destructive";
const ROW_INLINE =
  "ok-focus-ring flex min-w-0 flex-1 list-none items-center gap-2 rounded-(--ok-radius-control-sm) px-1";

const NOT_YET: (sentence: string) => void = () => {};

// The thumbnail sits one step of inset inside its row, so its corners are the row's less that space.
const THUMB =
  "grid shrink-0 place-items-center overflow-hidden rounded-inner [--ok-inset:var(--ok-space-inset-xs)] [--ok-radius-outer:var(--ok-radius-control)] bg-foreground/10 text-muted-foreground";

const noop = () => () => {};

type Rejected = { id: string; name: string; reasons: string[] };

type RowContext = {
  messages: ReturnType<typeof useMessages>["fileDropzone"];
  locale: "ar" | "en";
  numerals?: Numerals;
  previews: boolean;
  directory: boolean;
  hasUpload: boolean;
  byFile: ReadonlyMap<File, DropzoneItem>;
  retry: (file: File) => void;
  size: (bytes: number) => string;
};

/** A picture of a file: a thumbnail when it is a picture the browser draws, otherwise an icon of its kind. */
function FileThumb({
  file,
  preview,
  kind,
  enabled,
  className,
}: {
  file?: File;
  preview?: string;
  kind: FileKind;
  enabled: boolean;
  className: string;
}) {
  const [url, setUrl] = React.useState<string>();
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => {
    if (!enabled || !file || !isPreviewable(file)) return;
    const next = URL.createObjectURL(file);
    // The address is made here, as it is an outside resource, so it has to be held in state.
    // oxlint-disable-next-line react/set-state-in-effect
    setUrl(next);
    setFailed(false);
    // The address is released when the row goes, so a removed picture is not kept in memory.
    return () => URL.revokeObjectURL(next);
  }, [file, enabled]);
  const src = enabled && !failed ? (preview ?? url) : undefined;
  return (
    <span className={cn(THUMB, className)} data-kind={kind} data-preview={src ? "" : undefined}>
      {src ? (
        // The picture is decoration: the name is beside it. It is drawn by the browser as an image
        // and never as markup, so nothing in the file runs.
        // oxlint-disable-next-line next/no-img-element
        <img
          src={src}
          alt=""
          decoding="async"
          draggable={false}
          className="size-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <Icon icon={KIND_ICON[kind]} size={18} />
      )}
    </span>
  );
}

/** What a row says about its file under the name: the size, and where the upload is. */
function RowMeta({ item, size, ctx }: { item?: DropzoneItem; size: number; ctx: RowContext }) {
  const m = ctx.messages;
  const show = (text: string) => (ctx.numerals ? toNumerals(text, ctx.numerals) : text);
  const status = item?.status;
  return (
    <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
      <span>{ctx.size(size)}</span>
      {status === "pending" ? (
        <>
          <span aria-hidden="true">·</span>
          <span>{m.status.pending}</span>
        </>
      ) : null}
      {status === "uploading" ? (
        <>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {m.status.uploading} {formatPercent(item?.progress ?? 0, ctx.numerals)}
          </span>
        </>
      ) : null}
      {status === "done" ? (
        <>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Icon icon={CheckCircleIcon} size={14} className="text-success" />
            {m.status.done}
          </span>
        </>
      ) : null}
      {status === "error" ? (
        <>
          <span aria-hidden="true">·</span>
          <span
            className="inline-flex min-w-0 items-center gap-1 text-destructive"
            title={item?.error}
          >
            <Icon icon={AlertIcon} size={14} className="shrink-0" />
            <span className="truncate">{show(m.failedWith(item?.error || m.uploadFailed))}</span>
          </span>
        </>
      ) : null}
    </span>
  );
}

/** The upload bar of a row. It is a progress bar, so its value is read and its name says which file. */
function RowProgress({ item, name, ctx }: { item: DropzoneItem; name: string; ctx: RowContext }) {
  return (
    <Progress value={item.progress ?? 0} aria-label={ctx.messages.progressLabel(name)}>
      <ProgressTrack className="mt-1.5 block h-1 w-full overflow-hidden rounded-(--ok-radius-full) bg-foreground/15">
        <ProgressIndicator className="block h-full rounded-(--ok-radius-full) bg-primary motion-safe:transition-[width] motion-safe:duration-(--ok-dur-hover) motion-safe:ease-(--ok-ease-out)" />
      </ProgressTrack>
    </Progress>
  );
}

/** The content of one row, for a file of the list or for an earlier upload. */
function RowBody({
  file,
  item,
  name,
  size,
  preview,
  ctx,
  onRemove,
  thumb,
}: {
  file?: File;
  item?: DropzoneItem;
  name: string;
  size: number;
  preview?: string;
  ctx: RowContext;
  /** Given for a row that is not part of the file input, which has its own remove button. */
  onRemove?: () => void;
  thumb: string;
}) {
  const m = ctx.messages;
  const status = item?.status;
  const running = status === "uploading" || status === "pending";
  const kind = kindOf({ name, type: file?.type ?? "", size });
  const removeLabel = status === "uploading" ? m.cancelUpload(name) : m.remove(name);
  return (
    <>
      <FileThumb
        file={file}
        preview={preview}
        kind={kind}
        enabled={ctx.previews}
        className={thumb}
      />
      <span className="min-w-0 flex-1" data-status={status ?? "idle"}>
        <bdi className="block truncate text-sm font-medium" title={name}>
          {name}
        </bdi>
        <RowMeta item={item} size={size} ctx={ctx} />
        {running && ctx.hasUpload && item ? (
          <RowProgress item={item} name={name} ctx={ctx} />
        ) : null}
      </span>
      {status === "error" && file && item?.retryable !== false ? (
        <Button
          variant="ghost"
          size="sm"
          aria-label={m.retryFile(name)}
          onClick={() => ctx.retry(file)}
          className="shrink-0"
        >
          <Icon icon={RefreshIcon} size={14} data-icon="inline-start" />
          {m.retry}
        </Button>
      ) : null}
      {onRemove ? (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={removeLabel}
          onClick={onRemove}
          className="shrink-0"
        >
          <Icon icon={CloseIcon} size={16} />
        </Button>
      ) : (
        // The SDK's remove button is named for the file and stays out of the Tab order: the row is
        // one stop, and Delete on it removes the file.
        <FileInputItemRemove
          render={<Button variant="ghost" size="icon-sm" className="shrink-0" />}
          aria-label={removeLabel}
        >
          <Icon icon={CloseIcon} size={16} />
        </FileInputItemRemove>
      )}
    </>
  );
}

function FileRows({
  ctx,
  remote,
  onRemoveRemote,
  files,
  inline,
}: {
  ctx: RowContext;
  remote: readonly DropzoneItem[];
  onRemoveRemote: (item: DropzoneItem) => void;
  files: readonly File[];
  inline: boolean;
}) {
  if (!files.length && !remote.length) return null;
  return (
    <div
      className={cn(
        "relative z-(--ok-z-sticky) flex min-w-0 flex-col gap-2",
        inline ? "flex-1" : "w-full text-start",
      )}
      data-slot="file-dropzone-list"
    >
      {remote.length ? (
        <ul aria-label={ctx.messages.listLabel} className="m-0 flex list-none flex-col gap-2 p-0">
          {remote.map((item) => (
            <li key={item.id} className={inline ? ROW_INLINE : ROW}>
              <RowBody
                item={item}
                name={item.name}
                size={item.size}
                preview={item.preview}
                ctx={ctx}
                onRemove={() => onRemoveRemote(item)}
                thumb={inline ? "size-8" : "size-10"}
              />
            </li>
          ))}
        </ul>
      ) : null}
      {files.length ? (
        <FileInputList
          render={<ul />}
          aria-label={ctx.messages.listLabel}
          className="m-0 flex list-none flex-col gap-2 p-0"
        >
          <FileInputItem render={<li />} className={inline ? ROW_INLINE : ROW}>
            {({ file }) => {
              const name = ctx.directory ? relativePath(file) : file.name;
              return (
                <RowBody
                  file={file}
                  item={ctx.byFile.get(file)}
                  name={name}
                  size={file.size}
                  ctx={ctx}
                  thumb={inline ? "size-8" : "size-10"}
                />
              );
            }}
          </FileInputItem>
        </FileInputList>
      ) : null}
    </div>
  );
}

/** Why files were refused, one line each, as an alert: the person is waiting for the answer. */
function RejectedList({
  rejected,
  ctx,
  onDismiss,
}: {
  rejected: readonly Rejected[];
  ctx: RowContext;
  onDismiss: () => void;
}) {
  const m = ctx.messages;
  if (!rejected.length) return null;
  const shown = rejected.slice(0, 5);
  const more = rejected.length - shown.length;
  return (
    <div
      role="alert"
      data-slot="file-dropzone-rejected"
      className="flex min-w-0 items-start gap-2 rounded-(--ok-radius-control) border border-destructive bg-destructive/10 p-2 ps-3 text-sm text-destructive"
    >
      <Icon icon={AlertIcon} size={18} className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">
        <span className="sr-only">{m.announce.rejected(rejected.length)}</span>
        <ul aria-label={m.rejectedLabel} className="m-0 flex list-none flex-col gap-0.5 p-0">
          {shown.map((entry) => (
            <li key={entry.id} className="min-w-0">
              <bdi className="font-medium break-words">{entry.name}</bdi>
              <span aria-hidden="true"> · </span>
              <span className="break-words">{entry.reasons.join("")}</span>
            </li>
          ))}
          {more > 0 ? <li>{m.announce.more(more)}</li> : null}
        </ul>
      </div>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={m.dismiss}
        onClick={onDismiss}
        className="shrink-0 text-destructive"
      >
        <Icon icon={CloseIcon} size={16} />
      </Button>
    </div>
  );
}

export type FileDropzoneProps = Omit<
  React.ComponentProps<"div">,
  | "defaultValue"
  | "onChange"
  | "children"
  | "className"
  | "title"
  | "prefix"
  | "form"
  | "name"
  | "onDrop"
  | "onDropCapture"
> & {
  /** The files, to control the zone. Use it with `onValueChange`. */
  value?: File[];
  /** The files at first, when you do not control them. A form reset returns to them. */
  defaultValue?: File[];
  /** Called when files are added or removed, with what changed. `details.cancel()` keeps the files as they were. */
  onValueChange?: (files: File[], details: FileInputValueChangeDetails) => void;
  /** Called with the files a drop, a paste or the picker added, after they passed every check. */
  onFilesAccepted?: (files: File[]) => void;
  /** Called with the files that were refused, each with every reason. */
  onFilesRejected?: (rejected: FileRejection[]) => void;
  /** The types taken: MIME types, wildcards and extensions, as `accept` on a native input. */
  accept?: string | readonly string[];
  /** Whether it holds several files. A new file replaces the current one otherwise. */
  multiple?: boolean;
  /** The most files it holds. */
  maxFiles?: number;
  /** The largest a file may be, in bytes. */
  maxSize?: number;
  /** The smallest a file may be, in bytes. */
  minSize?: number;
  /** The most all the files together may be, in bytes. */
  maxTotalSize?: number;
  /** Whether the same file (name, size and last change) can be added twice. Refused by default. */
  allowDuplicates?: boolean;
  /** A check of your own. Return a reason to refuse the file; it is shown as you wrote it. */
  validate?: (file: File, batch: { accepted: readonly File[] }) => string | null | undefined | void;
  /** Picks a whole folder. Dropped folders are read too, and rows show the path inside the folder. */
  directory?: boolean;
  /** Opens the camera on phones: `"user"`, `"environment"`, or `true`. */
  capture?: boolean | "user" | "environment";
  /** The name the files submit under with a form. */
  name?: string;
  /** The id of a form to belong to, when the zone is not inside it. */
  form?: string;
  /** Blocks a form from being submitted with no file. */
  required?: boolean;
  disabled?: boolean;
  /** Marks the zone wrong: the edge turns red. A Field sets it for you. */
  invalid?: boolean;
  /** A zone with an icon and a prompt, or a bar with a button and the name of the file. */
  layout?: "full" | "compact";
  /** Once the list holds this many files, a full zone folds into the bar. */
  compactAt?: number;
  /** The padding, the icon and the text of a full zone, or the height of a compact one. */
  size?: Size;
  /** How the zone looks: `soft` (default) with a fill and no edge, or `bare` with no box. */
  variant?: FieldVariant;
  /** Shows the soft focus halo. Off by default for every variant, as on an `Input`. */
  focusRing?: boolean;
  /** The prompt of a full zone, instead of the built-in one. */
  label?: React.ReactNode;
  /** The line under it, instead of the one built from the limits. */
  description?: React.ReactNode;
  /** The prompt while files that will be accepted are over the zone. */
  dropLabel?: string;
  /** The icon of a full zone. */
  icon?: IconSource;
  /** Whether the list is under the zone or inside it. */
  listPlacement?: "below" | "inside";
  /** Whether a picture gets a thumbnail. */
  previews?: boolean;
  /** Sends each file when it is added. Resolve when it is stored, reject with an Error to say why not. */
  onUpload?: FileDropzoneUploader;
  /** Whether files are sent as soon as they are added. Off, call `apiRef.start()`. */
  autoUpload?: boolean;
  /** How many files are sent at once. */
  maxConcurrent?: number;
  /** Rows that are there already, such as earlier uploads. They are not part of the files and do not submit. */
  defaultItems?: readonly FileDropzoneItem[];
  /** Called when a row of `defaultItems` is removed. */
  onRemoveItem?: (item: FileDropzoneItem) => void;
  /** Called with every row, in order, whenever one changes: its status, its progress, its error. */
  onItemsChange?: (items: FileDropzoneItem[]) => void;
  /** Takes files pasted while the focus is in the zone (`true`), anywhere on the page (`"document"`), or none. */
  paste?: boolean | "document";
  /** Takes files dropped anywhere on the page, with an overlay while a drag is over it. */
  fullPage?: boolean;
  /** The digits sizes, counts and percents are written in. */
  numerals?: Numerals;
  /** A controller from `createFileInputController()`, to add and remove files from anywhere. */
  controller?: FileInputController;
  /** Gives a handle to open the picker, start the uploads and clear the files. */
  apiRef?: React.Ref<FileDropzoneApi>;
  "aria-label"?: string;
  className?: string;
};

/**
 * A place to drop files, paste them or choose them, with a list of what was chosen. It is built on
 * the UI SDK File Input, so it has the picker, the checks, the form support and the announcements,
 * and adds the pictures, the limits the SDK does not have (a total size, duplicates, an extension
 * that disagrees with the type), and uploads with progress, retry, cancel and a limit on how many
 * run at once. The press, the keyboard and the paste all work without a drag.
 */
function FileDropzone({
  value: controlledValue,
  defaultValue,
  onValueChange,
  onFilesAccepted,
  onFilesRejected,
  accept,
  multiple = true,
  maxFiles,
  maxSize,
  minSize,
  maxTotalSize,
  allowDuplicates = false,
  validate,
  directory = false,
  capture,
  name,
  form,
  required,
  disabled,
  invalid,
  layout = "full",
  compactAt,
  size = "default",
  variant: ownVariant,
  focusRing: ownRing,
  label,
  description,
  dropLabel,
  icon,
  listPlacement = "below",
  previews = true,
  onUpload,
  autoUpload = true,
  maxConcurrent = 3,
  defaultItems,
  onRemoveItem,
  onItemsChange,
  paste = true,
  fullPage = false,
  numerals,
  controller: ownController,
  apiRef,
  "aria-label": ariaLabel,
  "aria-describedby": describedBy,
  className,
  ...rest
}: FileDropzoneProps) {
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const messages = useMessages();
  const m = messages.fileDropzone;
  const locale = useLocale();
  const hintId = React.useId();
  const root = React.useRef<HTMLDivElement>(null);

  const isMany = multiple || directory;
  const [inner, setInner] = React.useState<File[]>(defaultValue ?? []);
  const files = controlledValue ?? inner;
  const [created] = React.useState(createFileInputController);
  const controller = ownController ?? created;
  const [remote, setRemote] = React.useState<readonly DropzoneItem[]>(defaultItems ?? []);
  const [rejected, setRejected] = React.useState<Rejected[]>([]);
  const [said, setSaid] = React.useState("");

  const show = React.useCallback(
    (text: string) => (numerals ? toNumerals(text, numerals) : text),
    [numerals],
  );
  const format = React.useCallback(
    (bytes: number) => formatBytes(bytes, locale, m.units, numerals),
    [locale, m.units, numerals],
  );

  // Handlers and settings that the long-lived pieces (the validator, the queue) read when they run,
  // so they never act on a render that is gone.
  const latest = React.useRef({
    accept,
    multiple: isMany,
    allowDuplicates,
    maxTotalSize,
    validate,
    onUpload,
    maxConcurrent,
    autoUpload,
    controller,
    say: NOT_YET,
  });
  React.useEffect(() => {
    latest.current = {
      accept,
      multiple: isMany,
      allowDuplicates,
      maxTotalSize,
      validate,
      onUpload,
      maxConcurrent,
      autoUpload,
      controller,
      say: (sentence) => setSaid((previous) => (previous === sentence ? `${sentence} ` : sentence)),
    };
  });
  // These read the latest settings when a file is checked or an upload starts, never while drawing.
  // oxlint-disable react/refs
  const checks = React.useMemo(
    () =>
      createFileValidator(() => ({
        accept: latest.current.accept,
        multiple: latest.current.multiple,
        allowDuplicates: latest.current.allowDuplicates,
        maxTotalSize: latest.current.maxTotalSize,
        current: () => latest.current.controller.getValue(),
        custom: latest.current.validate,
      })),
    [],
  );

  const messagesRef = React.useRef(m);
  React.useEffect(() => {
    messagesRef.current = m;
  });
  const [queue] = React.useState(() =>
    createUploadQueue({
      upload: () => latest.current.onUpload,
      maxConcurrent: () => latest.current.maxConcurrent,
      autoStart: () => latest.current.autoUpload,
      emit: (event: UploadEvent) => {
        const words = messagesRef.current.announce;
        const { done, failed } = event;
        const sentence =
          failed.length === 0
            ? done.length === 1
              ? words.uploaded(done[0]!.name)
              : words.allUploaded(done.length)
            : done.length === 0 && failed.length === 1
              ? words.failed(failed[0]!.name, failed[0]!.error || messagesRef.current.uploadFailed)
              : words.someFailed(done.length, failed.length);
        latest.current.say(sentence);
      },
    }),
  );
  // oxlint-enable react/refs
  const queued = React.useSyncExternalStore(
    queue.subscribe,
    queue.getSnapshot,
    queue.getServerSnapshot,
  );
  const hasUpload = onUpload !== undefined;
  React.useEffect(() => {
    if (hasUpload) queue.sync(files);
    else queue.clear();
  }, [files, hasUpload, queue]);
  React.useEffect(() => () => queue.clear(), [queue]);
  const byFile = React.useMemo(
    () => new Map(queued.flatMap((item) => (item.file ? [[item.file, item] as const] : []))),
    [queued],
  );

  const items = React.useMemo<DropzoneItem[]>(
    () => [
      ...remote,
      ...files.map(
        (file) => byFile.get(file) ?? { id: fileId(file), name: file.name, size: file.size, file },
      ),
    ],
    [remote, files, byFile],
  );
  const onItemsChangeRef = React.useRef(onItemsChange);
  React.useEffect(() => {
    onItemsChangeRef.current = onItemsChange;
  });
  React.useEffect(() => {
    onItemsChangeRef.current?.(items);
  }, [items]);

  React.useImperativeHandle(
    apiRef,
    () => ({
      open: () => void controller.open(),
      start: () => queue.start(),
      clear: () => void controller.clear(),
      focus: () => controller.focus(),
      getFiles: () => controller.getValue(),
    }),
    [controller, queue],
  );

  // Pasting is on by default for the focus inside the zone, since the SDK takes it. It is turned off
  // by stopping the event before it reaches the zone.
  React.useEffect(() => {
    const element = root.current;
    if (paste !== false || !element) return;
    const stop = (event: Event) => event.stopPropagation();
    element.addEventListener("paste", stop, true);
    return () => element.removeEventListener("paste", stop, true);
  }, [paste]);

  const emit = useFeedback();
  const handleChange = (next: File[], details: FileInputValueChangeDetails) => {
    onValueChange?.(next, details);
    if (details.canceled) return;
    // Files taken in by a person answer with success; a removal is dismissed.
    if (details.added.length > 0) emit("success", { source: "pointer" });
    else if (details.removed.length > 0 && details.reason !== "reset")
      emit("dismiss", { source: "pointer" });
    setInner(next);
    if (details.reason === "reset") setRejected([]);
    if (details.added.length) {
      // A drop that holds both good and refused files keeps the refusals it just made; only an
      // earlier pick's refusals go.
      if (!details.rejected.length) setRejected([]);
      onFilesAccepted?.(details.added);
    }
  };
  const limits = { maxSize, minSize, maxFiles, maxTotalSize, multiple: isMany };
  const handleReject = (list: FileRejection[]) => {
    setRejected(
      list.map((entry) => ({
        id: `${fileId(entry.file)}-${entry.reasons.join(",")}`,
        name: directory ? relativePath(entry.file) : entry.file.name,
        reasons: [show(describeReasons(entry.reasons, limits, m, format))],
      })),
    );
    onFilesRejected?.(list);
    emit("error", { source: "pointer" });
  };
  const announcement = (change: FileInputChange) => {
    if (change.added.length) {
      return show(
        m.announce.added(
          change.added.length,
          nameList(
            change.added.map((file) => (directory ? relativePath(file) : file.name)),
            m,
          ),
        ),
      );
    }
    if (change.removed.length && change.reason !== "reset") {
      return show(
        m.announce.removed(
          nameList(
            change.removed.map((file) => file.name),
            m,
          ),
        ),
      );
    }
    return null;
  };

  // What the zone says it takes, from the limits it was given.
  const labels = acceptLabels(accept, m);
  const parts: string[] = [];
  if (labels.length) parts.push(m.accepted(m.join(labels)));
  if (maxSize !== undefined) parts.push(m.maxSize(format(maxSize)));
  if (minSize !== undefined) parts.push(m.minSize(format(minSize)));
  if (maxFiles !== undefined && isMany) parts.push(m.maxFiles(maxFiles));
  if (maxTotalSize !== undefined) parts.push(m.maxTotal(format(maxTotalSize)));
  const hint = description ?? (parts.length ? show(parts.join(" · ")) : null);

  const ctx: RowContext = {
    messages: m,
    locale,
    numerals,
    previews,
    directory,
    hasUpload,
    byFile,
    retry: (file) => queue.retry(file),
    size: format,
  };
  const compact = layout === "compact" || (compactAt !== undefined && files.length >= compactAt);
  const full = maxFiles !== undefined && isMany && files.length >= maxFiles;
  const stateAttrs = {
    "data-filled": files.length ? "" : undefined,
    "data-full": full ? "" : undefined,
    "data-invalid": invalid ? "" : undefined,
    "aria-invalid": invalid ? true : undefined,
  } as const;

  const boxClass = (extra: string) =>
    cn(BOX, VARIANT[variant], FOCUS_QUIET, focusRing && FOCUS_RING, extra);
  const describedIds =
    [hint ? hintId : undefined, describedBy].filter(Boolean).join(" ") || undefined;
  const dragWords = (zone: { dragAccept: boolean; dragReject: boolean }) =>
    zone.dragReject ? m.titleReject : zone.dragAccept ? (dropLabel ?? m.titleActive) : null;

  const listBelow = listPlacement === "below" && !(compact && !isMany);
  const inlineSingle = compact && !isMany && (files.length > 0 || remote.length > 0);
  const rows = (inline: boolean) => (
    <FileRows
      ctx={ctx}
      remote={remote}
      onRemoveRemote={(item) => {
        setRemote((current) => current.filter((entry) => entry.id !== item.id));
        onRemoveItem?.(item);
      }}
      files={files}
      inline={inline}
    />
  );

  const fullSize = FULL_SIZE[size];
  const compactSize = COMPACT_SIZE[size];
  const idleIcon = icon ?? (directory ? FolderUploadIcon : CloudUploadIcon);
  const compactLabel = isMany
    ? files.length
      ? m.addMore
      : m.chooseFiles
    : files.length
      ? m.replaceFile
      : m.chooseFile;

  // A name given to the zone is added to what the trigger shows, not put in its place: the trigger
  // can still be asked for by its visible words.
  const spokenName = ariaLabel ? <span className="sr-only">, {ariaLabel}</span> : null;

  const zone = compact ? (
    <FileInputDropzone
      pasteTarget={paste === "document" ? "document" : undefined}
      className={boxClass(compactSize.box)}
      data-layout="compact"
      data-size={size}
      {...stateAttrs}
    >
      {(state) => {
        const words = dragWords(state);
        return (
          <>
            <FileInputTrigger
              render={
                <Button
                  variant="secondary"
                  size={compactSize.button}
                  style={compactSize.style}
                  className="relative z-(--ok-z-sticky) shrink-0"
                />
              }
              data-dz-trigger=""
              aria-describedby={describedIds}
              aria-invalid={invalid ? true : undefined}
            >
              <SourceIcon source={idleIcon} size={16} data-icon="inline-start" />
              {compactLabel}
              {spokenName}
            </FileInputTrigger>
            {inlineSingle && !words ? (
              rows(true)
            ) : (
              <span
                id={hint || !files.length ? hintId : undefined}
                className={cn("min-w-0 flex-1 truncate text-muted-foreground", compactSize.text)}
                data-drag={words ? "" : undefined}
              >
                {words ?? hint ?? (files.length ? null : m.noFile)}
              </span>
            )}
          </>
        );
      }}
    </FileInputDropzone>
  ) : (
    <FileInputDropzone
      pasteTarget={paste === "document" ? "document" : undefined}
      className={boxClass(cn(fullSize.box, fullSize.gap))}
      data-layout="full"
      data-size={size}
      {...stateAttrs}
    >
      {(state) => {
        const words = dragWords(state);
        const title = words ?? label ?? (isMany ? m.title : m.titleOne);
        return (
          <>
            <FileInputTrigger
              className={cn(TRIGGER_FULL, fullSize.gap)}
              data-dz-trigger=""
              aria-describedby={describedIds}
              aria-invalid={invalid ? true : undefined}
            >
              <span
                className={cn(
                  ICON_BOX,
                  fullSize.icon,
                  state.dragAccept && "bg-foreground/15 text-foreground motion-safe:-translate-y-1",
                  state.dragReject && "bg-destructive/15 text-destructive",
                )}
                aria-hidden="true"
              >
                <SourceIcon
                  source={state.dragReject ? AlertIcon : state.dragAccept ? DownloadIcon : idleIcon}
                  size={fullSize.iconSize}
                />
              </span>
              <span
                className={cn(
                  "font-medium",
                  fullSize.title,
                  state.dragReject ? "text-destructive" : "text-foreground",
                )}
              >
                {title}
              </span>
              {spokenName}
            </FileInputTrigger>
            {hint ? (
              <p id={hintId} className={cn("m-0 text-muted-foreground", fullSize.hint)}>
                {hint}
              </p>
            ) : null}
            {listPlacement === "inside" && (files.length || remote.length) ? (
              <div className="relative z-(--ok-z-sticky) mt-2 w-full">{rows(false)}</div>
            ) : null}
          </>
        );
      }}
    </FileInputDropzone>
  );

  return (
    <FileInput
      ref={root}
      accept={accept}
      multiple={isMany}
      directory={directory}
      capture={capture}
      maxFiles={maxFiles}
      maxSize={maxSize}
      minSize={minSize}
      validate={checks}
      value={files}
      onValueChange={handleChange}
      onReject={handleReject}
      announcement={announcement}
      name={name}
      form={form}
      required={required}
      disabled={disabled}
      controller={controller}
      data-component="file-dropzone"
      className={cn("flex w-full min-w-0 flex-col gap-3", className)}
      {...rest}
    >
      {zone}
      <RejectedList rejected={rejected} ctx={ctx} onDismiss={() => setRejected([])} />
      {listBelow ? rows(false) : null}
      {fullPage ? <PageOverlay ctx={ctx} dropLabel={dropLabel} /> : null}
      <span role="status" aria-live="polite" className="sr-only" data-slot="file-dropzone-status">
        {said}
      </span>
    </FileInput>
  );
}

/**
 * The overlay of a page-wide zone: it shows while files are over the window and takes a drop that
 * lands on no other zone. It is drawn in the document body, so no ancestor can clip or move it.
 */
function PageOverlay({ ctx, dropLabel }: { ctx: RowContext; dropLabel?: string }) {
  const mounted = React.useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  if (!mounted) return null;
  const m = ctx.messages;
  return createPortal(
    <FileInputDropzone
      target="document"
      aria-hidden="true"
      data-slot="file-dropzone-overlay"
      className="pointer-events-none fixed inset-0 z-(--ok-z-popup) hidden items-center justify-center bg-background/80 p-6 backdrop-blur-sm data-dragging:flex"
    >
      {(state) => (
        <div
          className={cn(
            "flex max-w-md flex-col items-center gap-3 rounded-(--ok-radius-surface-lg) border-2 border-solid bg-background p-10 text-center shadow-lg",
            state.dragReject
              ? "border-destructive text-destructive"
              : "border-foreground text-foreground",
          )}
        >
          <Icon icon={state.dragReject ? AlertIcon : DownloadIcon} size={32} />
          <span className="text-base font-medium">
            {state.dragReject ? m.titleReject : (dropLabel ?? m.dropAnywhere)}
          </span>
        </div>
      )}
    </FileInputDropzone>,
    document.body,
  );
}

export { FileDropzone };
