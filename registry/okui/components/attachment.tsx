// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Loader } from "@/components/okui/loader";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import {
  attachmentIcon,
  attachmentKind,
  attachmentLabel,
  formatFileSize,
} from "@/lib/okui/attachment";
import { AlertCircleIcon } from "@/lib/okui/icons/alert-circle";
import { CloseIcon } from "@/lib/okui/icons/close";
import { cn } from "@/lib/utils";

// A file a person attached to a message, or one a model sent back. One shape in three sizes: a
// chip for the header of a Prompt Input, a row for a list, a tile for pictures. A picture shows
// itself; any other file shows the icon of its kind. A name is a name, never translated, and keeps
// its own direction inside an Arabic line.

type AttachmentVariant = "inline" | "list" | "grid";
type AttachmentStatus = "ready" | "uploading" | "error";

const VariantContext = React.createContext<AttachmentVariant>("list");

type AttachmentsProps = React.ComponentProps<"ul"> & {
  /**
   * `inline`: chips that wrap, for the header of a Prompt Input. `list`: a column of rows.
   * `grid`: tiles that wrap, for pictures. Default `list`.
   */
  variant?: AttachmentVariant;
  /** The name of the list. Defaults to "Attachments" in the page's language. */
  label?: string;
};

const LIST: Record<AttachmentVariant, string> = {
  inline: "flex flex-wrap items-center gap-1.5",
  list: "flex flex-col gap-1.5",
  grid: "flex flex-wrap gap-2",
};

/** The list that holds `Attachment`s. It is a `ul`, named, so a screen reader says how many. */
function Attachments({ variant = "list", label, className, ...props }: AttachmentsProps) {
  const messages = useMessages();
  return (
    <VariantContext.Provider value={variant}>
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

const ITEM: Record<AttachmentVariant, string> = {
  inline:
    "inline-flex h-8 max-w-60 items-center gap-1.5 rounded-full bg-secondary ps-1.5 pe-1 text-xs text-secondary-foreground",
  list: "flex w-full items-center gap-3 rounded-(--ok-radius-surface) bg-muted p-2 text-sm",
  grid: "group/attachment flex size-28 flex-col overflow-hidden rounded-(--ok-radius-surface) bg-muted text-xs",
};

const THUMB: Record<AttachmentVariant, string> = {
  inline: "size-5 rounded-full",
  list: "size-10 rounded-(--ok-radius-control)",
  grid: "w-full flex-1 rounded-none",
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
        "relative flex shrink-0 items-center justify-center overflow-hidden bg-foreground/5 text-muted-foreground",
        THUMB[variant],
        variant === "inline" && "[&_svg]:size-3.5",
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
  const variant = own ?? inherited;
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
      className={cn("relative min-w-0", ITEM[variant], failed && "bg-destructive/10", className)}
      {...props}
    >
      <Thumb name={name} type={type} src={src} variant={variant} />
      {variant === "grid" ? (
        <span className="flex min-w-0 flex-col gap-0.5 px-2 py-1.5">
          <span className="flex min-w-0 items-center">{title}</span>
          {hasDetails && !uploading ? (
            <span className="truncate text-[0.6875rem] text-muted-foreground">{details}</span>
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
          size="icon-xs"
          agentConfirm={false}
          aria-label={messages.attachment.remove(name)}
          onClick={onRemove}
          className={cn(
            variant === "grid" &&
              "absolute end-1 top-1 bg-background/80 opacity-0 transition-opacity group-focus-within/attachment:opacity-100 group-hover/attachment:opacity-100 pointer-coarse:opacity-100 motion-reduce:transition-none",
          )}
        >
          <Icon icon={CloseIcon} />
        </Button>
      ) : null}
      {uploading && known !== undefined ? (
        <div
          role="progressbar"
          aria-label={messages.attachment.uploading(name)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(known)}
          className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden bg-foreground/10"
        >
          <div
            className="h-full bg-primary transition-[width] motion-reduce:transition-none"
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
