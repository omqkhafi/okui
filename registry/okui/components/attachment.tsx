// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Loader } from "@/components/okui/loader";
import { useFieldSize } from "@/hooks/okui/use-field-size";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { BUTTON_SIZE, controlBelow, controlSize, type ControlSize } from "@/lib/okui/control";
import {
  attachmentIcon,
  attachmentKind,
  attachmentLabel,
  formatFileSize,
} from "@/lib/okui/attachment";
import { AlertCircleIcon } from "@/lib/okui/icons/alert-circle";
import { CloseIcon } from "@/lib/okui/icons/close";
import { TONE } from "@/lib/okui/tone";
import { cn } from "@/lib/utils";

// A file a person attached to a message, or one a model sent back. One shape in three sizes: a
// chip for the header of a Prompt Input, a row for a list, a tile for pictures. A picture shows
// itself; any other file shows the icon of its kind. A name is a name, never translated, and keeps
// its own direction inside an Arabic line.
//
// Flat: a chip, a row and a tile are one fill step (the neutral tone, `--ok-fill-1`), a failed one the
// destructive tone, and none has a border or a shadow. A chip is a part of a field, so its size is the
// field's: two rungs below the Prompt Input it sits in (`controlBelow`), or `chipSize`. What is set
// into a chip rounds by what is left of its corner (`rounded-inner`), and the thumbnail of a chip has
// no fill of its own, so a chip in a Prompt Input in a card is not a box in a box in a box.
//
// Component tokens (rule 13):
//   --ok-attachment-chip   the height of a chip, the control token of its rung; the thumbnail and the
//                          remove button are drawn from it

type AttachmentVariant = "inline" | "list" | "grid";
type AttachmentStatus = "ready" | "uploading" | "error";

type VariantValue = { variant: AttachmentVariant; chip: ControlSize };

// A chip outside a field is a `sm` part, as tall as a small button.
const STANDALONE_CHIP: ControlSize = "sm";

const VariantContext = React.createContext<VariantValue>({
  variant: "list",
  chip: STANDALONE_CHIP,
});

// The control token each rung's chip reads, written in full so Tailwind finds each class.
const CHIP_HEIGHT: Record<ControlSize, string> = {
  xs: "[--ok-attachment-chip:var(--ok-control-xs)]",
  sm: "[--ok-attachment-chip:var(--ok-control-sm)]",
  md: "[--ok-attachment-chip:var(--ok-control-md)]",
  lg: "[--ok-attachment-chip:var(--ok-control-lg)]",
  xl: "[--ok-attachment-chip:var(--ok-control-xl)]",
  "2xl": "[--ok-attachment-chip:var(--ok-control-2xl)]",
};

type AttachmentsProps = React.ComponentProps<"ul"> & {
  /**
   * `inline`: chips that wrap, for the header of a Prompt Input. `list`: a column of rows.
   * `grid`: tiles that wrap, for pictures. Default `list`.
   */
  variant?: AttachmentVariant;
  /**
   * The rung of the ladder a chip is drawn at (`inline` only). In a Prompt Input it is two rungs
   * below the field's, and anywhere else `sm`.
   */
  chipSize?: ControlSize;
  /** The name of the list. Defaults to "Attachments" in the page's language. */
  label?: string;
};

const LIST: Record<AttachmentVariant, string> = {
  inline: "flex flex-wrap items-center gap-(--ok-space-stack-xs)",
  list: "flex flex-col gap-(--ok-space-stack-xs)",
  grid: "flex flex-wrap gap-(--ok-space-stack-sm)",
};

/** The list that holds `Attachment`s. It is a `ul`, named, so a screen reader says how many. */
function Attachments({ variant = "list", chipSize, label, className, ...props }: AttachmentsProps) {
  const messages = useMessages();
  const field = useFieldSize();
  const chip = chipSize ?? (field ? controlBelow(field) : STANDALONE_CHIP);
  const value = React.useMemo(() => ({ variant, chip }), [variant, chip]);
  return (
    <VariantContext.Provider value={value}>
      <ul
        data-slot="attachments"
        data-variant={variant}
        aria-label={label ?? messages.attachment.list}
        className={cn("m-0 min-w-0 list-none p-0", LIST[variant], className)}
        {...props}
      />
    </VariantContext.Provider>
  );
}

type AttachmentProps = Omit<React.ComponentProps<"li">, "children"> & {
  /** The file's name, shown as it is. */
  name: string;
  /** The media type (`image/png`), used with the extension to choose the icon and to know a picture. */
  type?: string;
  /** The size in bytes, written in the unit that fits. */
  size?: number;
  /** The address of a picture to show as the thumbnail. Without one, a file shows the icon of its kind. */
  src?: string;
  /** `ready` (default), `uploading` or `error`. */
  status?: AttachmentStatus;
  /** How far an upload is, 0 to 100. Without it an upload shows a spinner. */
  progress?: number;
  /** Says why it failed, in place of "Upload failed". */
  error?: string;
  /** Makes the name a link, for a file you can open or download. */
  href?: string;
  /** Called when the person removes it. Without it there is no remove button. */
  onRemove?: () => void;
  /** Replaces the text under the name (the type and the size). */
  meta?: React.ReactNode;
  /** Overrides the variant of the surrounding `Attachments`. */
  variant?: AttachmentVariant;
};

// What a chip, a row and a tile are made of. The fill is the neutral tone's (one step), and what is
// set into each rounds by what is left of its corner.
const ITEM: Record<AttachmentVariant, string> = {
  inline:
    "inline-flex max-w-60 items-center ps-(--ok-space-stack-xs) pe-(--ok-space-stack-xs) data-removable:pe-0 [--ok-inset:var(--ok-space-stack-xs)] [--ok-radius-outer:var(--ok-radius-control)]",
  list: "flex w-full min-h-(--ok-row-lg) items-center gap-3 p-2 text-sm [--ok-inset:var(--ok-space-inset-xs)] [--ok-radius-outer:var(--ok-radius-control)]",
  grid: "group/attachment flex size-28 flex-col overflow-hidden text-xs",
};

const THUMB: Record<AttachmentVariant, string> = {
  // No fill: the chip is the box, and the thumbnail is set into it.
  inline: "size-[calc(var(--ok-attachment-chip)-var(--ok-space-inset-xs))] rounded-inner",
  list: "size-10 rounded-inner bg-(--ok-fill-2)",
  grid: "w-full flex-1 rounded-none bg-(--ok-fill-2)",
};

function Thumb({
  name,
  type,
  src,
  variant,
}: {
  name: string;
  type?: string;
  src?: string;
  variant: AttachmentVariant;
}) {
  // A picture that did not load is remembered by its address, so a new address tries again.
  const [failedSrc, setFailedSrc] = React.useState<string>();
  const picture = src && failedSrc !== src && attachmentKind(name, type) === "image";
  return (
    <span
      aria-hidden
      data-slot="attachment-thumb"
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden text-muted-foreground",
        THUMB[variant],
        variant === "grid" && "[&_svg]:size-6",
      )}
    >
      {picture ? (
        // oxlint-disable-next-line next/no-img-element
        <img
          src={src}
          alt=""
          loading="lazy"
          draggable={false}
          onError={() => setFailedSrc(src)}
          className="size-full object-cover"
        />
      ) : (
        <Icon icon={attachmentIcon(name, type)} />
      )}
    </span>
  );
}

/**
 * One attached file: its thumbnail or the icon of its kind, its name, its type and size, a remove
 * button, and the state of an upload. It is a list item, so put it in `Attachments`.
 */
function Attachment({
  name,
  type,
  size,
  src,
  status = "ready",
  progress,
  error,
  href,
  onRemove,
  meta,
  variant: own,
  className,
  ...props
}: AttachmentProps) {
  const messages = useMessages();
  const locale = useLocale();
  const inherited = React.useContext(VariantContext);
  const variant = own ?? inherited.variant;
  const rung = inherited.chip;
  const chip = controlSize(rung);
  const label = attachmentLabel(name);
  const sized = size === undefined ? "" : formatFileSize(size, locale);
  const uploading = status === "uploading";
  const failed = status === "error";
  const known = typeof progress === "number" ? Math.min(Math.max(progress, 0), 100) : undefined;

  const title = href ? (
    <Button
      variant="link"
      size="xs"
      agentConfirm={false}
      className="h-auto min-w-0 justify-start p-0 text-[length:inherit] font-medium text-foreground"
      render={<a href={href} />}
    >
      <bdi className="truncate">{name}</bdi>
    </Button>
  ) : (
    <bdi className="truncate font-medium">{name}</bdi>
  );

  const details = failed ? (
    <span role="alert" className="inline-flex items-center gap-1 text-destructive">
      <Icon icon={AlertCircleIcon} aria-hidden className="size-3.5" />
      {error ?? messages.attachment.failed}
    </span>
  ) : (
    (meta ?? (
      <>
        {label ? <bdi>{label}</bdi> : null}
        {label && sized ? " · " : null}
        {sized ? <bdi>{sized}</bdi> : null}
      </>
    ))
  );
  const hasDetails = failed || meta !== undefined || Boolean(label) || Boolean(sized);

  return (
    <li
      data-slot="attachment"
      data-variant={variant}
      data-status={status}
      data-kind={attachmentKind(name, type)}
      data-removable={onRemove ? "" : undefined}
      className={cn(
        "relative min-w-0 rounded-(--ok-radius-control)",
        TONE[failed ? "destructive" : "neutral"].soft,
        ITEM[variant],
        variant === "inline" && [CHIP_HEIGHT[rung], chip.height, chip.text, chip.gap],
        className,
      )}
      {...props}
    >
      <Thumb name={name} type={type} src={src} variant={variant} />
      {variant === "grid" ? (
        <span className="flex min-w-0 flex-col gap-0.5 px-2 py-1.5">
          <span className="flex min-w-0 items-center">{title}</span>
          {hasDetails && !uploading ? (
            <span className="truncate text-2xs text-muted-foreground">{details}</span>
          ) : null}
        </span>
      ) : (
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="flex min-w-0 items-center">{title}</span>
          {hasDetails && variant === "list" && !uploading ? (
            <span className="truncate text-xs text-muted-foreground">{details}</span>
          ) : null}
        </span>
      )}
      {uploading && known === undefined ? (
        <Loader size="sm" label={messages.attachment.uploading(name)} />
      ) : null}
      {onRemove ? (
        <Button
          type="button"
          variant="ghost"
          size={variant === "inline" ? BUTTON_SIZE[rung].icon : "icon-xs"}
          agentConfirm={false}
          aria-label={messages.attachment.remove(name)}
          onClick={onRemove}
          className={cn(
            variant === "grid" &&
              "absolute end-1 top-1 bg-(--ok-surface-page) opacity-0 transition-opacity duration-(--ok-dur-hover) group-focus-within/attachment:opacity-100 group-hover/attachment:opacity-100 pointer-coarse:opacity-100 motion-reduce:transition-none",
          )}
        >
          <Icon icon={CloseIcon} />
        </Button>
      ) : null}
      {uploading && known !== undefined ? (
        <div
          data-slot="attachment-progress"
          role="progressbar"
          aria-label={messages.attachment.uploading(name)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(known)}
          className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden bg-(--ok-fill-2)"
        >
          <div
            data-slot="attachment-progress-bar"
            className="h-full bg-primary transition-[width] duration-(--ok-dur-base) ease-(--ok-ease-out) motion-reduce:transition-none"
            style={{ width: `${known}%` }}
          />
        </div>
      ) : null}
    </li>
  );
}

/**
 * The address of a local preview of a picture, made when the file is a picture and let go of when
 * it changes or the component leaves, so the browser does not keep the file in memory.
 */
function useFilePreview(file: Blob | null | undefined): string | undefined {
  const [url, setUrl] = React.useState<string>();
  const previewable = Boolean(file?.type.startsWith("image/"));
  React.useEffect(() => {
    if (!file || !previewable) return;
    const made = URL.createObjectURL(file);
    // The address is an outside resource made here, so it is held in state.
    // oxlint-disable-next-line react/set-state-in-effect
    setUrl(made);
    // It is released when the file changes or the component goes, so the browser does not keep it.
    return () => URL.revokeObjectURL(made);
  }, [file, previewable]);
  return previewable ? url : undefined;
}

type AttachmentFileProps = Omit<AttachmentProps, "name" | "type" | "size" | "src"> & {
  /** The file to show: its name, type and size are read, and a picture previews itself. */
  file: File;
};

/** An `Attachment` of a `File` the person chose, pasted or dropped. */
function AttachmentFile({ file, ...props }: AttachmentFileProps) {
  const src = useFilePreview(file);
  return <Attachment name={file.name} type={file.type} size={file.size} src={src} {...props} />;
}

export { Attachment, AttachmentFile, Attachments, useFilePreview };
export type {
  AttachmentFileProps,
  AttachmentProps,
  AttachmentStatus,
  AttachmentsProps,
  AttachmentVariant,
};
