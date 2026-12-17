// SPDX-License-Identifier: Apache-2.0
"use client";

import { shortcuts, useShortcut } from "@ui-sdk/react/shortcuts";
import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useMessages } from "@/hooks/okui/use-messages";
import { AlphabetIcon } from "@/lib/okui/icons/alphabet";
import { DownloadIcon } from "@/lib/okui/icons/download";
import { RedoIcon } from "@/lib/okui/icons/redo";
import { TrashIcon } from "@/lib/okui/icons/trash";
import { UndoIcon } from "@/lib/okui/icons/undo";
import {
  EMPTY_SIGNATURE,
  SIGNATURE_BASELINE,
  SIGNATURE_FONT,
  SIGNATURE_INKS,
  SIGNATURE_TYPED_SIZE,
  SIGNATURE_WIDTH,
  SIGNATURE_WIDTHS,
  historyCommit,
  historyOf,
  historyRedo,
  historyUndo,
  isNamedInk,
  isSignatureEmpty,
  normalizePressure,
  shouldAddPoint,
  signatureHeight,
  signatureToDataURL,
  signatureToJSON,
  signatureToSvg,
  strokePath,
  typedPosition,
} from "@/lib/okui/signature";
import type {
  SignatureExportOptions,
  SignatureHistory,
  SignatureImageType,
  SignatureInk,
  SignaturePoint,
  SignatureStroke,
  SignatureValue,
  SignatureWidth,
} from "@/lib/okui/signature";
import { cn } from "@/lib/utils";

type Size = "sm" | "default" | "lg" | "full";

// How wide the pad may be: one token on the root. The pad fills its container up to this and keeps
// its ratio, so its height follows. Class names are written out in full, since Tailwind finds
// classes by reading the source.
const SIZE = {
  sm: "[--ok-signature-pad-width:calc(var(--spacing)*80)]",
  default: "[--ok-signature-pad-width:calc(var(--spacing)*128)]",
  lg: "[--ok-signature-pad-width:calc(var(--spacing)*176)]",
  full: "max-w-none",
} as const;

// The named inks are theme tokens, so a pen follows the theme: the foreground, the info hue, that
// hue turned to violet, and the destructive color. Each is read from the page when the ink is
// drawn, since it is an SVG fill, not a canvas. A file made with the Export methods uses print
// inks instead.
//
// Component tokens:
//   --ok-signature-pad-width       how wide the pad may be (the SIZE map)
//   --ok-signature-pad-edge        the baseline, and the edge under more contrast
//   --ok-signature-pad-baseline    where the baseline is, a share of the height
//   --ok-signature-pad-ink-ink|blue|violet|red   the four named inks, set by `ok-signature-pad` in foundation.css
const ROOT = [
  "group/signature ok-signature-pad relative flex w-full min-w-0 max-w-(--ok-signature-pad-width) flex-col gap-2 text-sm",
  "[--ok-signature-pad-edge:var(--border-strong,var(--border))]",
  "data-invalid:[--ok-signature-pad-edge:var(--destructive)] in-data-invalid:[--ok-signature-pad-edge:var(--destructive)]",
  "data-disabled:opacity-50",
].join(" ");

// The writing area. Its ratio is set inline from the `aspectRatio` prop. `touch-none` keeps a finger
// that draws from scrolling the page. A pad that is read-only or disabled does not draw, so the
// cursor says so.
const SURFACE = [
  "relative block w-full touch-none select-none overflow-hidden rounded-(--ok-radius-surface)",
  // A fill, not a box: one step of the text color, which reads the same on the page and on a card.
  // An invalid pad is tinted and its mark turns red; more contrast gives the edge back.
  "bg-(--ok-fill-2) text-foreground outline-none ok-focus-ring ok-edge-contrast cursor-crosshair",
  "in-data-invalid:bg-destructive/12 data-invalid:bg-destructive/12",
  "data-readonly:cursor-default data-disabled:cursor-not-allowed data-typed:cursor-default",
  "in-data-invalid:[--ok-ring-color:var(--destructive)] in-data-invalid:[--ok-mark-share:100%] data-invalid:[--ok-ring-color:var(--destructive)] data-invalid:[--ok-mark-share:100%]",
].join(" ");

const HIDDEN = "pointer-events-none absolute size-px overflow-hidden opacity-0";

const SR_ONLY = "sr-only";

type InkInput = SignatureInk | (string & {});

/** Why the value changed. */
export type SignatureChangeReason =
  | "stroke"
  | "undo"
  | "redo"
  | "clear"
  | "typed"
  | "set"
  | "reset";

export type SignatureChangeDetails = { reason: SignatureChangeReason };

/** What the controller can do to a mounted pad. */
export type SignaturePadController = {
  getValue(): SignatureValue;
  /** Replaces the signature (an earlier one, loaded from storage) as a person's change, so it can be undone. */
  setValue(value: SignatureValue): void;
  clear(): void;
  undo(): void;
  redo(): void;
  isEmpty(): boolean;
  /** The signature as a picture (a data URL). Empty text when there is no signature. */
  toDataURL(
    options?: SignatureExportOptions & { type?: SignatureImageType; quality?: number },
  ): Promise<string>;
  /** The signature as a standalone SVG. */
  toSVG(options?: SignatureExportOptions): string;
  /** The strokes as JSON text. */
  toJSON(): string;
  focus(): void;
};

type Bound = Omit<SignaturePadController, never>;

const bindings = new WeakMap<SignaturePadController, Bound>();

const idle: Bound = {
  getValue: () => EMPTY_SIGNATURE,
  setValue: () => {},
  clear: () => {},
  undo: () => {},
  redo: () => {},
  isEmpty: () => true,
  toDataURL: async () => "",
  toSVG: () => "",
  toJSON: () => signatureToJSON(EMPTY_SIGNATURE),
  focus: () => {},
};

/** Creates a controller to pass as `controller`, one for each pad that is mounted. */
export function createSignaturePadController(): SignaturePadController {
  const controller: SignaturePadController = {
    getValue: () => (bindings.get(controller) ?? idle).getValue(),
    setValue: (value) => (bindings.get(controller) ?? idle).setValue(value),
    clear: () => (bindings.get(controller) ?? idle).clear(),
    undo: () => (bindings.get(controller) ?? idle).undo(),
    redo: () => (bindings.get(controller) ?? idle).redo(),
    isEmpty: () => (bindings.get(controller) ?? idle).isEmpty(),
    toDataURL: (options) => (bindings.get(controller) ?? idle).toDataURL(options),
    toSVG: (options) => (bindings.get(controller) ?? idle).toSVG(options),
    toJSON: () => (bindings.get(controller) ?? idle).toJSON(),
    focus: () => (bindings.get(controller) ?? idle).focus(),
  };
  return controller;
}

function useControllable<T>(value: T | undefined, defaultValue: T) {
  const [inner, setInner] = React.useState(defaultValue);
  const controlled = value !== undefined;
  return [controlled ? value : inner, setInner, controlled] as const;
}

/** The CSS color a stroke is drawn in on the page. */
const inkColor = (color: string) =>
  isNamedInk(color) ? `var(--ok-signature-pad-ink-${color})` : color;

type FormFormat = "png" | "svg" | "json";

export type SignaturePadProps = Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange" | "children" | "color"
> & {
  /** The signature. Pass it to control the pad. */
  value?: SignatureValue;
  /** The signature at first, when uncontrolled: strokes, a saved picture or a typed name. */
  defaultValue?: SignatureValue;
  /** Runs after every change, with the new value and why. */
  onValueChange?: (value: SignatureValue, details: SignatureChangeDetails) => void;
  /** Runs when a stroke begins. */
  onStrokeStart?: () => void;
  /** Runs when a stroke is finished, with that stroke. */
  onStrokeEnd?: (stroke: SignatureStroke) => void;
  /** The color of the pen: a named ink or any CSS color. */
  penColor?: InkInput;
  defaultPenColor?: InkInput;
  onPenColorChange?: (color: string) => void;
  /** The nib: `fine`, `medium` or `bold`. */
  penWidth?: SignatureWidth;
  defaultPenWidth?: SignatureWidth;
  onPenWidthChange?: (width: SignatureWidth) => void;
  /** The thinnest the line gets, in logical units (the pad is 600 wide). Overrides the nib. */
  minWidth?: number;
  /** The thickest the line gets. Overrides the nib. */
  maxWidth?: number;
  /** Lines of one width, whatever the speed or the pressure. Default `false`. */
  fixedWidth?: boolean;
  /** How much the path is smoothed, 0 to 1. Default `0.5`. */
  smoothing?: number;
  /** Width over height of the writing area. Default `2.4`. */
  aspectRatio?: number;
  /** How wide the pad may be: 20, 32 or 44 rem, or the whole container. Default `default`. */
  size?: Size;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  /** The name the signature submits under, as a data URL (see `valueFormat`). */
  name?: string;
  form?: string;
  /** What a form receives: a `png` data URL, an `svg` text or the `json` of the strokes. Default `png`. */
  valueFormat?: FormFormat;
  /** The hint on the baseline. Default is "Sign here". */
  placeholder?: React.ReactNode;
  /** The signer's name, printed under the baseline. */
  signer?: React.ReactNode;
  /** Draws the baseline and its mark. Default `true`. */
  baseline?: boolean;
  /** Shows Undo, Redo and Clear. Default `true`. */
  controls?: boolean;
  /** Shows the ink colors and the nib widths. Default `false`. */
  penControls?: boolean;
  /** The inks the color choice offers, named or CSS colors. Default the four named inks. */
  colors?: readonly InkInput[];
  /** Offers a typed name for a person who cannot draw. Default `false`. */
  typedFallback?: boolean;
  /** Buttons that save the signature as a file. Default none. */
  downloadFormats?: readonly ("png" | "svg")[];
  /** The file name, without its extension. Default `signature`. */
  fileName?: string;
  /** Options for the exported file and the form value. */
  exportOptions?: SignatureExportOptions;
  /** Sets and reads the pad from anywhere. Create one with `createSignaturePadController()`. */
  controller?: SignaturePadController;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
};

function download(href: string, name: string) {
  const link = document.createElement("a");
  link.href = href;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
}

/**
 * A pad to sign on, with a mouse, a finger or a pen. The line is thick where the hand slows and
 * thin where it speeds up, or follows a pen's pressure. Undo, redo and clear are buttons and keys,
 * the signature can be saved as strokes, SVG or PNG, and a typed name stands in for a person who
 * cannot draw. The pad is the only part that needs a pointer; everything else is a control.
 */
export function SignaturePad({
  value,
  defaultValue,
  onValueChange,
  onStrokeStart,
  onStrokeEnd,
  penColor,
  defaultPenColor = "ink",
  onPenColorChange,
  penWidth,
  defaultPenWidth = "medium",
  onPenWidthChange,
  minWidth,
  maxWidth,
  fixedWidth = false,
  smoothing = 0.5,
  aspectRatio = 12 / 5,
  size = "default",
  disabled = false,
  readOnly = false,
  required = false,
  invalid = false,
  name,
  form,
  valueFormat = "png",
  placeholder,
  signer,
  baseline = true,
  controls = true,
  penControls = false,
  colors = SIGNATURE_INKS,
  typedFallback = false,
  downloadFormats = [],
  fileName = "signature",
  exportOptions,
  controller,
  className,
  style,
  id,
  ref,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
  ...props
}: SignaturePadProps) {
  const messages = useMessages();
  const uid = React.useId();
  const keysId = `${uid}-keys`;
  const stateId = `${uid}-state`;
  const scope = `signature-pad-${uid}`;
  const rootRef = React.useRef<HTMLDivElement>(null);
  const surfaceRef = React.useRef<HTMLDivElement>(null);
  const liveRef = React.useRef<SVGPathElement>(null);
  const formInputRef = React.useRef<HTMLInputElement>(null);
  const composed = useComposedRefs(ref, rootRef);

  const height = signatureHeight(aspectRatio);
  const [color, setColor] = useControllable<string>(penColor, defaultPenColor);
  const [widthName, setWidthName] = useControllable<SignatureWidth>(penWidth, defaultPenWidth);
  const nib = SIGNATURE_WIDTHS[widthName];
  const nibMin = minWidth ?? nib.min;
  const nibMax = Math.max(maxWidth ?? nib.max, nibMin);

  const [history, setHistory] = React.useState<SignatureHistory>(() =>
    historyOf(defaultValue ?? EMPTY_SIGNATURE),
  );
  const controlled = value !== undefined;
  const present = controlled ? value : history.present;
  const empty = isSignatureEmpty(present);
  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;
  const typedValue = present.typed ?? "";

  const [typing, setTyping] = React.useState(Boolean(defaultValue?.typed));
  const [announcement, setAnnouncement] = React.useState({ text: "", count: 0 });
  const [formValue, setFormValue] = React.useState("");
  const editable = !disabled && !readOnly;
  const drawing = React.useRef<{
    id: number;
    start: number;
    rect: DOMRect;
    meta: Pick<SignatureStroke, "color" | "min" | "max" | "fixed">;
    points: SignaturePoint[];
  } | null>(null);

  // The latest of everything a pointer or key handler reads, so a handler made once never reads a
  // render that is gone.
  const latest = React.useRef({ present, history, height, smoothing, empty });
  React.useEffect(() => {
    latest.current = { present, history, height, smoothing, empty };
  });

  const announce = React.useCallback((text: string) => {
    setAnnouncement((previous) => ({ text, count: previous.count + 1 }));
  }, []);

  const emit = React.useCallback(
    (next: SignatureValue, reason: SignatureChangeReason) => {
      onValueChange?.(next, { reason });
    },
    [onValueChange],
  );

  const commit = React.useCallback(
    (next: SignatureValue, reason: SignatureChangeReason, record = true) => {
      const { history: before, present: current } = latest.current;
      const withHeight = { ...next, height: latest.current.height };
      setHistory(
        record
          ? historyCommit({ ...before, present: current }, withHeight)
          : { ...before, present: withHeight },
      );
      latest.current = {
        ...latest.current,
        present: withHeight,
        empty: isSignatureEmpty(withHeight),
      };
      emit(withHeight, reason);
    },
    [emit],
  );

  const undo = React.useCallback(() => {
    const { history: before, present: current } = latest.current;
    const next = historyUndo({ ...before, present: current });
    if (next.present === current) return;
    setHistory(next);
    emit(next.present, "undo");
    announce(messages.signatureUndone);
  }, [announce, emit, messages.signatureUndone]);

  const redo = React.useCallback(() => {
    const { history: before, present: current } = latest.current;
    const next = historyRedo({ ...before, present: current });
    if (next.present === current) return;
    setHistory(next);
    emit(next.present, "redo");
    announce(messages.signatureRedone);
  }, [announce, emit, messages.signatureRedone]);

  const clear = React.useCallback(() => {
    if (latest.current.empty) return;
    commit({ strokes: [] }, "clear");
    announce(messages.signatureCleared);
  }, [announce, commit, messages.signatureCleared]);

  // The keys work while focus is anywhere in the pad but a text field, where they stay the field's.
  const live = editable ? scope : undefined;
  const keyOptions = { scope: live, allowInInput: false } as const;
  useShortcut(live ? "mod+z" : null, undo, { ...keyOptions, description: messages.signatureUndo });
  useShortcut(live ? "mod+shift+z" : null, redo, {
    ...keyOptions,
    description: messages.signatureRedo,
  });
  useShortcut(live ? "mod+y" : null, redo, keyOptions);
  useShortcut(live ? "delete" : null, clear, {
    ...keyOptions,
    description: messages.signatureClear,
  });
  useShortcut(live ? "backspace" : null, clear, keyOptions);
  React.useEffect(() => () => shortcuts.setScope(scope, false), [scope]);

  // The value a form receives, built after each change.
  React.useEffect(() => {
    if (!name && !required) return;
    let canceled = false;
    const run = async () => {
      if (isSignatureEmpty(present)) return "";
      if (valueFormat === "json") return signatureToJSON(present);
      if (valueFormat === "svg")
        return signatureToSvg(present, { height, smoothing, ...exportOptions });
      return signatureToDataURL(present, { height, smoothing, ...exportOptions });
    };
    void run().then((result) => {
      if (!canceled) setFormValue(result);
    });
    return () => {
      canceled = true;
    };
  }, [present, name, required, valueFormat, height, smoothing, exportOptions]);

  // A required pad with no signature makes the form invalid with a message of its own.
  React.useEffect(() => {
    formInputRef.current?.setCustomValidity(required && empty ? messages.signatureRequired : "");
  }, [required, empty, formValue, messages.signatureRequired]);

  // A form reset returns an uncontrolled pad to where it began.
  React.useEffect(() => {
    const owner = formInputRef.current?.form;
    if (!owner || controlled) return;
    const reset = () => {
      const first = defaultValue ?? EMPTY_SIGNATURE;
      setHistory(historyOf(first));
      setTyping(Boolean(first.typed));
      emit(first, "reset");
    };
    owner.addEventListener("reset", reset);
    return () => owner.removeEventListener("reset", reset);
  }, [controlled, defaultValue, emit, name, required]);

  // The controller reaches the pad through the same functions the buttons use.
  React.useEffect(() => {
    if (!controller) return;
    bindings.set(controller, {
      getValue: () => latest.current.present,
      setValue: (next) => commit(next, "set"),
      clear,
      undo,
      redo,
      isEmpty: () => latest.current.empty,
      toDataURL: (options) =>
        signatureToDataURL(latest.current.present, {
          height: latest.current.height,
          smoothing: latest.current.smoothing,
          ...exportOptions,
          ...options,
        }),
      toSVG: (options) =>
        signatureToSvg(latest.current.present, {
          height: latest.current.height,
          smoothing: latest.current.smoothing,
          ...exportOptions,
          ...options,
        }),
      toJSON: () => signatureToJSON(latest.current.present),
      focus: () => surfaceRef.current?.focus(),
    });
    return () => {
      bindings.delete(controller);
    };
  }, [clear, commit, controller, exportOptions, redo, undo]);

  const point = (event: PointerEvent, rect: DOMRect, origin: number): SignaturePoint => [
    ((event.clientX - rect.x) / rect.width) * SIGNATURE_WIDTH,
    ((event.clientY - rect.y) / rect.height) * latest.current.height,
    Math.max(0, event.timeStamp - origin),
    normalizePressure(event.pointerType, event.pressure),
  ];

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!editable || typing || drawing.current) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const surface = event.currentTarget;
    try {
      surface.setPointerCapture(event.pointerId);
    } catch {
      // A pointer that has already gone cannot be captured; the stroke still starts.
    }
    surface.focus({ preventScroll: true });
    const rect = surface.getBoundingClientRect();
    const meta = { color, min: nibMin, max: nibMax, ...(fixedWidth ? { fixed: true } : {}) };
    drawing.current = {
      id: event.pointerId,
      start: event.nativeEvent.timeStamp,
      rect,
      meta,
      points: [point(event.nativeEvent, rect, event.nativeEvent.timeStamp)],
    };
    const path = liveRef.current;
    if (path) {
      path.style.fill = inkColor(color);
      path.setAttribute("d", strokePath({ ...meta, points: drawing.current.points }, smoothing));
    }
    onStrokeStart?.();
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const current = drawing.current;
    if (!current || current.id !== event.pointerId) return;
    // A fast hand makes more moves than a frame shows. The browser keeps them, and each is a point.
    const batch = event.nativeEvent.getCoalescedEvents?.();
    const events = batch && batch.length > 0 ? batch : [event.nativeEvent];
    let added = false;
    for (const next of events) {
      const sample = point(next, current.rect, current.start);
      if (shouldAddPoint(current.points[current.points.length - 1], sample[0], sample[1])) {
        current.points.push(sample);
        added = true;
      }
    }
    if (added)
      liveRef.current?.setAttribute(
        "d",
        strokePath({ ...current.meta, points: current.points }, smoothing),
      );
  };

  const finish = (event: React.PointerEvent<HTMLDivElement>, keep: boolean) => {
    const current = drawing.current;
    if (!current || current.id !== event.pointerId) return;
    drawing.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    liveRef.current?.setAttribute("d", "");
    if (!keep || current.points.length === 0) return;
    const stroke: SignatureStroke = { ...current.meta, points: current.points };
    const wasEmpty = latest.current.empty;
    commit(
      { strokes: [...latest.current.present.strokes, stroke], image: latest.current.present.image },
      "stroke",
    );
    onStrokeEnd?.(stroke);
    if (wasEmpty) announce(messages.signatureAdded);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    // Escape drops a stroke that is under way.
    if (event.key === "Escape" && drawing.current) {
      drawing.current = null;
      liveRef.current?.setAttribute("d", "");
    }
  };

  const handleTyped = (text: string) => {
    const hasInk =
      latest.current.present.strokes.length > 0 || Boolean(latest.current.present.image);
    commit({ strokes: [], typed: text || undefined }, "typed", hasInk || latest.current.empty);
    if (latest.current.empty && text) announce(messages.signatureAdded);
  };

  const label = ariaLabel ?? messages.signatureLabel;
  const stateText = empty ? messages.signatureNone : messages.signatureSigned;
  const describedBy =
    [ariaLabelledby ? stateId : null, keysId, ariaDescribedby].filter(Boolean).join(" ") ||
    undefined;

  const { x: typedX, y: typedY } = typedPosition(height);
  const strokes = present.strokes;
  const ink = React.useMemo(() => [...new Set(colors)], [colors]);
  const inkName = (value: string) =>
    ({
      ink: messages.signatureInkInk,
      blue: messages.signatureInkBlue,
      violet: messages.signatureInkViolet,
      red: messages.signatureInkRed,
    })[value] ?? value;

  const save = async (format: "png" | "svg") => {
    const options = { height, smoothing, ...exportOptions };
    if (format === "svg") {
      const svg = signatureToSvg(present, options);
      if (!svg) return;
      const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
      download(url, `${fileName}.svg`);
      URL.revokeObjectURL(url);
      return;
    }
    const url = await signatureToDataURL(present, options);
    if (url) download(url, `${fileName}.png`);
  };

  return (
    <div
      ref={composed}
      id={id}
      data-slot="signature-pad"
      data-empty={empty ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-readonly={readOnly ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
      className={cn(ROOT, SIZE[size], className)}
      style={style}
      onFocus={() => {
        if (editable) shortcuts.setScope(scope, true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) shortcuts.setScope(scope, false);
      }}
      {...props}
    >
      <div
        ref={surfaceRef}
        data-slot="signature-surface"
        role="img"
        tabIndex={disabled ? -1 : 0}
        aria-label={ariaLabelledby ? undefined : `${label}: ${stateText}`}
        aria-labelledby={ariaLabelledby}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        aria-disabled={disabled || undefined}
        aria-readonly={readOnly || undefined}
        data-empty={empty ? "" : undefined}
        data-readonly={readOnly ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        data-invalid={invalid ? "" : undefined}
        data-typed={typing ? "" : undefined}
        className={SURFACE}
        style={
          {
            aspectRatio,
            "--ok-signature-pad-baseline": `${SIGNATURE_BASELINE * 100}%`,
          } as React.CSSProperties
        }
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(event) => finish(event, true)}
        onPointerCancel={(event) => finish(event, false)}
        onLostPointerCapture={(event) => finish(event, true)}
        onKeyDown={handleKeyDown}
      >
        <svg
          viewBox={`0 0 ${SIGNATURE_WIDTH} ${height}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
          data-slot="signature-ink"
          className="pointer-events-none absolute inset-0 size-full"
        >
          {present.image ? (
            <image
              href={present.image}
              x={0}
              y={0}
              width={SIGNATURE_WIDTH}
              height={height}
              preserveAspectRatio="xMidYMid meet"
            />
          ) : null}
          {typedValue.trim() ? (
            <text
              x={typedX}
              y={typedY}
              textAnchor="middle"
              fontSize={SIGNATURE_TYPED_SIZE}
              style={{ fontFamily: SIGNATURE_FONT, fill: inkColor(color) }}
            >
              {typedValue}
            </text>
          ) : null}
          {strokes.map((stroke, index) => (
            <path
              key={index}
              d={strokePath(stroke, smoothing)}
              style={{ fill: inkColor(stroke.color) }}
            />
          ))}
          <path ref={liveRef} d="" />
        </svg>
        {baseline ? (
          <>
            <div
              aria-hidden="true"
              data-slot="signature-baseline"
              className="pointer-events-none absolute inset-x-4 top-(--ok-signature-pad-baseline) border-t border-(--ok-signature-pad-edge)"
            />
            <span
              aria-hidden="true"
              data-slot="signature-mark"
              className="pointer-events-none absolute start-4 top-(--ok-signature-pad-baseline) -translate-y-full pb-1 text-lg leading-none text-muted-foreground"
            >
              ×
            </span>
          </>
        ) : null}
        <p
          aria-hidden="true"
          data-slot="signature-hint"
          className="pointer-events-none absolute inset-x-0 top-0 flex h-(--ok-signature-pad-baseline) items-end justify-center pb-3 text-muted-foreground transition-opacity duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none data-hidden:opacity-0"
          data-hidden={empty && !typing ? undefined : ""}
        >
          {placeholder ?? messages.signatureHint}
        </p>
        {signer ? (
          <p
            data-slot="signature-signer"
            className="pointer-events-none absolute inset-x-4 top-(--ok-signature-pad-baseline) truncate pt-1.5 text-xs text-muted-foreground"
          >
            {signer}
          </p>
        ) : null}
      </div>

      {controls || penControls || downloadFormats.length > 0 ? (
        <div data-slot="signature-toolbar" className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {controls ? (
            <div
              role="group"
              aria-label={messages.signatureLabel}
              className="flex items-center gap-1"
            >
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={messages.signatureUndo}
                title={messages.signatureUndo}
                disabled={!editable || !canUndo}
                onClick={undo}
              >
                <Icon icon={UndoIcon} />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={messages.signatureRedo}
                title={messages.signatureRedo}
                disabled={!editable || !canRedo}
                onClick={redo}
              >
                <Icon icon={RedoIcon} />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={!editable || empty}
                onClick={clear}
              >
                <Icon icon={TrashIcon} data-icon="inline-start" />
                {messages.signatureClear}
              </Button>
            </div>
          ) : null}
          {penControls ? (
            <>
              <ToggleGroup
                aria-label={messages.signatureInkGroup}
                size="sm"
                variant="soft"
                deselectable={false}
                disabled={!editable || typing}
                value={[color]}
                onValueChange={(next) => {
                  const picked = next[0];
                  if (!picked) return;
                  setColor(picked);
                  onPenColorChange?.(picked);
                }}
              >
                {ink.map((entry) => (
                  <ToggleGroupItem
                    key={entry}
                    value={entry}
                    aria-label={inkName(entry)}
                    title={inkName(entry)}
                  >
                    <span
                      aria-hidden="true"
                      className="size-3.5 rounded-(--ok-radius-full) ok-edge-contrast"
                      style={{ background: inkColor(entry) }}
                    />
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <ToggleGroup
                aria-label={messages.signatureWidthGroup}
                size="sm"
                variant="soft"
                deselectable={false}
                disabled={!editable || typing}
                value={[widthName]}
                onValueChange={(next) => {
                  const picked = next[0] as SignatureWidth | undefined;
                  if (!picked) return;
                  setWidthName(picked);
                  onPenWidthChange?.(picked);
                }}
              >
                <ToggleGroupItem value="fine">{messages.signatureWidthFine}</ToggleGroupItem>
                <ToggleGroupItem value="medium">{messages.signatureWidthMedium}</ToggleGroupItem>
                <ToggleGroupItem value="bold">{messages.signatureWidthBold}</ToggleGroupItem>
              </ToggleGroup>
            </>
          ) : null}
          {downloadFormats.length > 0 ? (
            <div className="ms-auto flex items-center gap-1">
              {downloadFormats.map((format) => (
                <Button
                  key={format}
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={empty}
                  onClick={() => void save(format)}
                >
                  <Icon icon={DownloadIcon} data-icon="inline-start" />
                  {format === "png" ? messages.signatureSavePng : messages.signatureSaveSvg}
                </Button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {typedFallback ? (
        <div data-slot="signature-typed" className="flex flex-col items-start gap-2">
          <Button
            type="button"
            variant="link"
            size="sm"
            disabled={!editable}
            aria-expanded={typing}
            onClick={() => {
              if (typing && typedValue) commit({ strokes: [] }, "typed");
              setTyping(!typing);
            }}
          >
            <Icon icon={AlphabetIcon} data-icon="inline-start" />
            {typing ? messages.signatureDrawInstead : messages.signatureTypeInstead}
          </Button>
          {typing ? (
            <Input
              aria-label={messages.signatureTypeLabel}
              placeholder={messages.signatureTypePlaceholder}
              value={typedValue}
              disabled={!editable}
              autoComplete="name"
              onChange={(event) => handleTyped(event.target.value)}
            />
          ) : null}
        </div>
      ) : null}

      <p id={keysId} className={SR_ONLY}>
        {messages.signatureKeys}
      </p>
      <span id={stateId} className={SR_ONLY}>
        {stateText}
      </span>
      <span
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-slot="signature-status"
        className={SR_ONLY}
      >
        {announcement.text}
        {announcement.count % 2 === 0 ? "" : "​"}
      </span>
      {name || required ? (
        <input
          ref={formInputRef}
          type="text"
          tabIndex={-1}
          aria-hidden="true"
          name={name}
          form={form}
          required={required}
          disabled={disabled}
          value={formValue}
          onChange={() => {}}
          onFocus={() => surfaceRef.current?.focus()}
          className={HIDDEN}
        />
      ) : null}
    </div>
  );
}

export type {
  SignatureExportOptions,
  SignatureImageType,
  SignatureInk,
  SignaturePoint,
  SignatureStroke,
  SignatureValue,
  SignatureWidth,
};
export {
  parseSignature,
  signatureToDataURL,
  signatureToJSON,
  signatureToSvg,
} from "@/lib/okui/signature";
