// SPDX-License-Identifier: Apache-2.0
"use client";

import { cropImage } from "@ui-sdk/react/image";
import type { CropImageOptions, ImageSource } from "@ui-sdk/react/image";
import {
  ImageCropper as ImageCropperPrimitive,
  ImageCropperFlip as ImageCropperFlipPrimitive,
  ImageCropperGrid as ImageCropperGridPrimitive,
  ImageCropperHandle as ImageCropperHandlePrimitive,
  ImageCropperImage as ImageCropperImagePrimitive,
  ImageCropperRotate as ImageCropperRotatePrimitive,
  ImageCropperSelection as ImageCropperSelectionPrimitive,
  ImageCropperViewport as ImageCropperViewportPrimitive,
  ImageCropperZoom as ImageCropperZoomPrimitive,
  createImageCropperController,
} from "@ui-sdk/react/image-cropper";
import type {
  ImageCrop,
  ImageCropperController,
  ImageCropperCropChangeDetails,
  ImageCropperFlipDirection,
  ImageCropperHandlePosition,
  ImageCropperState,
} from "@ui-sdk/react/image-cropper";
import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Loader } from "@/components/okui/loader";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useMessages } from "@/hooks/okui/use-messages";
import { FlipHorizontalIcon } from "@/lib/okui/icons/flip-horizontal";
import { FlipVerticalIcon } from "@/lib/okui/icons/flip-vertical";
import { ImageAddIcon } from "@/lib/okui/icons/image-add";
import { ImageOffIcon } from "@/lib/okui/icons/image-off";
import { RefreshIcon } from "@/lib/okui/icons/refresh";
import { RotateLeftIcon } from "@/lib/okui/icons/rotate-left";
import { RotateRightIcon } from "@/lib/okui/icons/rotate-right";
import { ZoomInIcon } from "@/lib/okui/icons/zoom-in";
import { ZoomOutIcon } from "@/lib/okui/icons/zoom-out";
import { cn } from "@/lib/utils";

type Size = "sm" | "default" | "lg";
type Crop = Required<ImageCrop>;

// The size is two tokens on the root: how wide the cropper may be and how tall the picture may
// get, and a third for the frame of an avatar editor. Class names are written out in full, since
// Tailwind finds classes by reading the source.
const SIZE = {
  sm: "[--ok-cropper-width:20rem] [--ok-cropper-height:14rem] [--ok-cropper-frame:14rem]",
  default: "[--ok-cropper-width:32rem] [--ok-cropper-height:22rem] [--ok-cropper-frame:18rem]",
  lg: "[--ok-cropper-width:44rem] [--ok-cropper-height:30rem] [--ok-cropper-frame:24rem]",
} as const;

// The root is a column: the picture, then its controls. In a frame (an avatar editor) it is as wide
// as the frame, which is square.
const ROOT = [
  "group/cropper relative flex w-full min-w-0 max-w-(--ok-cropper-width) flex-col gap-3 text-sm",
  "data-[mode=frame]:max-w-(--ok-cropper-frame)",
  "data-disabled:opacity-50",
].join(" ");

// The picture's area. Its padding keeps the picture off the edges so a handle there can be reached.
// The picture's own ratio, once it loads, is the viewport's, up to the height the size allows; a
// frame is square. The dim outside the crop is a shadow of the selection, clipped by the viewport.
const VIEWPORT = [
  "relative block w-full touch-none select-none overflow-hidden rounded-(--ok-radius-surface) bg-muted p-3",
  "max-h-(--ok-cropper-height) [aspect-ratio:var(--image-cropper-aspect-ratio,4/3)]",
  "data-[mode=frame]:max-h-none data-[mode=frame]:aspect-square",
  "data-readonly:cursor-default!",
].join(" ");

// The photograph is drawn on, so the crop's edge and its lines are white over a black dim in both
// themes, as the scrim of a dialog is black: they need to read on any picture.
const SELECTION = [
  "box-border border border-white/90 outline-none ok-focus-ring",
  "shadow-[0_0_0_100vmax_color-mix(in_oklab,black_55%,transparent)]",
  "transition-[border-radius] duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none",
  "data-[shape=circle]:rounded-(--ok-radius-full)",
  "data-readonly:cursor-default!",
].join(" ");

// Two lines each way, in thirds. They show while a drag is under way, or always.
const GRID = [
  "[--ok-cropper-line:color-mix(in_oklab,white_65%,transparent)]",
  "[background:linear-gradient(to_right,transparent_calc(100%/3_-_0.5px),var(--ok-cropper-line)_calc(100%/3_-_0.5px),var(--ok-cropper-line)_calc(100%/3_+_0.5px),transparent_calc(100%/3_+_0.5px),transparent_calc(200%/3_-_0.5px),var(--ok-cropper-line)_calc(200%/3_-_0.5px),var(--ok-cropper-line)_calc(200%/3_+_0.5px),transparent_calc(200%/3_+_0.5px)),linear-gradient(to_bottom,transparent_calc(100%/3_-_0.5px),var(--ok-cropper-line)_calc(100%/3_-_0.5px),var(--ok-cropper-line)_calc(100%/3_+_0.5px),transparent_calc(100%/3_+_0.5px),transparent_calc(200%/3_-_0.5px),var(--ok-cropper-line)_calc(200%/3_-_0.5px),var(--ok-cropper-line)_calc(200%/3_+_0.5px),transparent_calc(200%/3_+_0.5px))]",
  "data-[shape=circle]:rounded-(--ok-radius-full)",
  "transition-opacity duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none",
].join(" ");

// A handle is white with a dark hairline, like the crop's edge, so it reads on any picture and in
// both themes. It sits on an edge of the selection, centered on it (the part places it by pixels, so the
// centering is a plain translation that no direction changes). The hit area is a layer around it:
// at least 24 px, and 44 px on a coarse pointer, as around every OKUI control.
const HANDLE = [
  "z-10 block -translate-x-1/2 -translate-y-1/2 border border-black/40 bg-white shadow-sm outline-none ok-focus-ring",
  "rounded-(--ok-radius-control-xs) transition-colors duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none",
  "after:absolute after:-inset-2 after:content-[''] pointer-coarse:after:-inset-3.5",
  "data-dragging:border-primary data-dragging:bg-primary",
  "data-[position=n]:h-1.5 data-[position=n]:w-5 data-[position=s]:h-1.5 data-[position=s]:w-5",
  "data-[position=e]:h-5 data-[position=e]:w-1.5 data-[position=w]:h-5 data-[position=w]:w-1.5",
  "data-[position=ne]:size-3 data-[position=nw]:size-3 data-[position=se]:size-3 data-[position=sw]:size-3",
].join(" ");

// The zoom is the SDK's native range input, drawn like an OKUI Slider: a rail that fills with the
// primary color up to the value and a thumb that is a ring around the page background. The fill is
// a percentage the part writes, and it runs the way the input does in each direction.
const ZOOM = [
  "block h-(--ok-control-xs) min-w-0 flex-1 cursor-pointer appearance-none bg-transparent outline-none pointer-coarse:h-(--ok-hit-min)",
  "[--ok-cropper-track:0.375rem] [--ok-cropper-thumb:1.125rem]",
  "[&::-webkit-slider-runnable-track]:h-(--ok-cropper-track) [&::-webkit-slider-runnable-track]:rounded-(--ok-radius-control)",
  "[&::-webkit-slider-runnable-track]:[background:linear-gradient(to_right,var(--primary)_var(--ok-zoom-fill),var(--secondary)_var(--ok-zoom-fill))]",
  "rtl:[&::-webkit-slider-runnable-track]:[background:linear-gradient(to_left,var(--primary)_var(--ok-zoom-fill),var(--secondary)_var(--ok-zoom-fill))]",
  "[&::-webkit-slider-thumb]:-mt-1.5 [&::-webkit-slider-thumb]:size-(--ok-cropper-thumb) [&::-webkit-slider-thumb]:appearance-none",
  "[&::-webkit-slider-thumb]:rounded-(--ok-radius-control) [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary",
  "[&::-webkit-slider-thumb]:bg-background [&::-webkit-slider-thumb]:shadow-xs",
  "[&::-moz-range-track]:h-(--ok-cropper-track) [&::-moz-range-track]:rounded-(--ok-radius-control) [&::-moz-range-track]:bg-secondary",
  "[&::-moz-range-progress]:h-(--ok-cropper-track) [&::-moz-range-progress]:rounded-(--ok-radius-control) [&::-moz-range-progress]:bg-primary",
  "[&::-moz-range-thumb]:size-(--ok-cropper-thumb) [&::-moz-range-thumb]:rounded-(--ok-radius-control) [&::-moz-range-thumb]:border-2",
  "[&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-background [&::-moz-range-thumb]:shadow-xs",
  "focus-visible:[&::-webkit-slider-thumb]:[outline:var(--ok-ring-width)_solid_var(--ok-ring-color)] focus-visible:[&::-webkit-slider-thumb]:[outline-offset:var(--ok-ring-offset)]",
  "focus-visible:[&::-moz-range-thumb]:[outline:var(--ok-ring-width)_solid_var(--ok-ring-color)] focus-visible:[&::-moz-range-thumb]:[outline-offset:var(--ok-ring-offset)]",
  "disabled:cursor-default disabled:opacity-50",
].join(" ");

const STATUS = [
  "absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-muted p-4 text-center text-muted-foreground",
].join(" ");

type RatioOption = number | null | { value: number | null; label?: React.ReactNode };

// The ratios a cropper offers when `ratios` is `true`. `null` is no fixed ratio.
const DEFAULT_RATIOS: readonly RatioOption[] = [null, 1, 4 / 3, 16 / 9];

/** The text of a ratio such as `16 / 9`: `16:9` where a small whole-number ratio matches it. */
function ratioLabel(value: number): string {
  for (let denominator = 1; denominator <= 21; denominator++) {
    const numerator = Math.round(value * denominator);
    if (numerator > 0 && Math.abs(numerator / denominator - value) < 0.001) {
      return `${numerator}:${denominator}`;
    }
  }
  return String(Math.round(value * 100) / 100);
}

const HANDLES: readonly ImageCropperHandlePosition[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];

type ExportKind = "file" | "blob" | "dataURL" | "canvas";
type ExportResults = { file: File; blob: Blob; dataURL: string; canvas: HTMLCanvasElement };

type CropOutput<K extends ExportKind = ExportKind> = Omit<CropImageOptions, "shape"> & {
  /**
   * What to hand back: a `File` (the default), a `Blob`, a data URL, or a canvas with the cropped
   * pixels.
   */
  as?: K;
  /** `"circle"` leaves the corners outside the round crop transparent. The root's `shape` by default. */
  shape?: "rectangle" | "circle";
};

function readAsDataURL(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/**
 * Cuts a crop out of an image and returns it as a `File`, a `Blob`, a data URL or a canvas, with a
 * type, a quality and a size. The crop is the one the cropper reports, in the image's own pixels.
 * A URL from another origin needs CORS, or the browser won't let the page read its pixels.
 */
async function exportCrop<K extends ExportKind = "file">(
  source: ImageSource,
  crop: ImageCrop,
  { as, ...options }: CropOutput<K> = {},
): Promise<ExportResults[K]> {
  const file = await cropImage(source, crop, options);
  const kind: ExportKind = as ?? "file";
  if (kind === "file" || kind === "blob") return file as ExportResults[K];
  if (kind === "dataURL") return (await readAsDataURL(file)) as ExportResults[K];
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0);
  bitmap.close();
  return canvas as ExportResults[K];
}

// What a crop is while a change to it is judged: an unfinished crop from the page is filled in.
const complete = (crop: ImageCrop): Crop => ({
  rotation: 0,
  flipX: false,
  flipY: false,
  ...crop,
});

type CropperState = ImageCropperState;

type SaveHandler = (result: ExportResults[ExportKind], crop: Crop) => unknown;

type Context = {
  controller: ImageCropperController;
  source: ImageSource | undefined;
  hasSource: boolean;
  ratio: number | null;
  setRatio: (ratio: number | null) => void;
  ratios: readonly RatioOption[];
  readOnly: boolean;
  maxZoom: number;
  shape: "rectangle" | "circle";
  currentCrop: () => Crop | null;
  reset: () => void;
  retry: () => void;
  output: CropOutput | undefined;
  onSave: SaveHandler | undefined;
  onFileChange: ((file: File) => void) | undefined;
};

const CropperContext = React.createContext<Context | null>(null);
const StateContext = React.createContext<CropperState | null>(null);

function useCropper(): Context {
  const context = React.useContext(CropperContext);
  if (!context) throw new Error("An Image cropper part must be used inside an ImageCropper.");
  return context;
}

// What a part reads of the cropper: whether it is working, its zoom and its crop. Outside a render
// of the root (never, in practice) it says nothing is loaded.
function useCropperState(): CropperState {
  const state = React.useContext(StateContext);
  return (
    state ?? {
      crop: null,
      zoom: 1,
      loading: true,
      error: false,
      dragging: false,
      mode: "box",
      shape: "rectangle",
      disabled: false,
    }
  );
}

/** What a custom part reads of the cropper's own state: the crop, the zoom, loading and errors. */
function useImageCropperState(): CropperState {
  useCropper();
  return useCropperState();
}

type PrimitiveProps = React.ComponentProps<typeof ImageCropperPrimitive>;

type ImageCropperProps = Omit<
  PrimitiveProps,
  "className" | "render" | "children" | "aspectRatio" | "src"
> & {
  className?: string;
  /** The image: a URL, or an object URL for a file someone picked. */
  src?: string;
  /** An image file or blob to crop. It shows through an object URL that is revoked when it changes. */
  file?: Blob;
  /** The size of the picture and its controls: how wide it may be and how tall the picture gets. */
  size?: Size;
  /**
   * What the picture's alternative text says. The picture itself is not read, since the crop area
   * is what a screen reader reaches.
   */
  alt?: string;
  /** Keeps the crop's width over its height, like `1` or `16 / 9`. `null` is free. */
  aspectRatio?: number | null;
  /** The ratio at first, when uncontrolled. */
  defaultAspectRatio?: number | null;
  /** Runs when the ratio changes, from the list of ratios or from outside. */
  onAspectRatioChange?: (ratio: number | null) => void;
  /**
   * A list of ratios to choose from, with its own label for each, or `true` for free, 1:1, 4:3 and
   * 16:9. A number is a ratio, `null` is free.
   */
  ratios?: boolean | readonly RatioOption[];
  /** Lines in thirds across the crop: while it is dragged (the default), always, or never. */
  grid?: boolean | "drag" | "always";
  /** The resize handles a box has: all eight (the default), none, or the ones you list. */
  handles?: boolean | readonly ImageCropperHandlePosition[];
  /** The controls under the picture: `true` for all of them, `false` for none, or the ones you list. */
  controls?: boolean | readonly ("zoom" | "rotate" | "flip" | "reset")[];
  /** Shows the crop but changes nothing. The crop area stays focusable; the handles and controls are hidden. */
  readOnly?: boolean;
  /** The widest the crop gets, in image pixels. A change that would pass it does not happen. */
  maxWidth?: number;
  /** The tallest the crop gets, in image pixels. A change that would pass it does not happen. */
  maxHeight?: number;
  /** Shows a button that cuts the crop out and passes the result, with the crop, to this. */
  onSave?: SaveHandler;
  /** The type, quality, size and kind of result of the save button. */
  output?: CropOutput;
  /** Shows a button that picks an image file, and passes the file to this. */
  onFileChange?: (file: File) => void;
  /** The parts to lay the cropper out yourself, or a function of its state. */
  children?: React.ReactNode | ((state: CropperState) => React.ReactNode);
};

/**
 * Chooses the part of a picture to keep. A box moves and resizes over the whole picture; a frame
 * keeps the crop still and pans and zooms the picture under it, like an avatar editor. Give it a
 * `src` or a `file`; the crop is reported in the picture's own pixels, as `crop`, `onCropChange`
 * and `onCropCommit` say, ready for `exportCrop`.
 *
 * With no children it draws the picture, the crop area, its handles and grid, the list of ratios,
 * the zoom, the rotate, flip and reset buttons, and, with `onSave`, a button that cuts the crop
 * out. Pass the parts as children to lay it out yourself.
 */
function ImageCropper({
  className,
  src,
  file,
  size = "default",
  alt,
  aspectRatio,
  defaultAspectRatio,
  onAspectRatioChange,
  ratios,
  grid = "drag",
  handles = true,
  controls = true,
  readOnly = false,
  maxWidth,
  maxHeight,
  onSave,
  output,
  onFileChange,
  children,
  controller: given,
  mode = "box",
  shape = "rectangle",
  maxZoom,
  disabled,
  crop,
  onCropChange,
  onCropCommit,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: ImageCropperProps) {
  const messages = useMessages();
  const [own] = React.useState(createImageCropperController);
  const controller = given ?? own;

  // A file shows through an object URL, made after mount and revoked when the file changes.
  const [made, setMade] = React.useState<{ file: Blob; url: string }>();
  React.useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    // The URL is an external resource that exists only while the file does, so it is made here.
    // oxlint-disable-next-line react/set-state-in-effect
    setMade({ file, url });
    return () => URL.revokeObjectURL(url);
  }, [file]);
  // Until the URL of this very file exists, the picture has none, so it never shows a revoked one.
  const shown = file ? (made?.file === file ? made.url : undefined) : src;
  const source: ImageSource | undefined = file ?? src;

  // The ratio is held here so the list of ratios can change it; the picture gets it as a number.
  const controlled = aspectRatio !== undefined;
  const [ownRatio, setOwnRatio] = React.useState<number | null>(defaultAspectRatio ?? null);
  const ratio = controlled ? aspectRatio : ownRatio;
  const firstRatio = React.useRef(ratio);
  const setRatio = React.useCallback(
    (next: number | null) => {
      if (!controlled) setOwnRatio(next);
      onAspectRatioChange?.(next);
    },
    [controlled, onAspectRatioChange],
  );

  const latest = React.useRef<Crop | null>(null);
  const initial = React.useRef<Crop | null>(null);
  const pendingReset = React.useRef(false);
  const applyReset = React.useCallback(() => {
    if (initial.current) controller.setCrop(initial.current, { reason: "imperative" });
  }, [controller]);
  React.useEffect(() => {
    if (!pendingReset.current) return;
    pendingReset.current = false;
    applyReset();
  }, [ratio, applyReset]);
  const reset = React.useCallback(() => {
    if (ratio !== firstRatio.current) {
      pendingReset.current = true;
      setRatio(firstRatio.current);
    } else {
      applyReset();
    }
  }, [ratio, setRatio, applyReset]);

  // A failed image tries again from a fresh picture element.
  const [attempt, setAttempt] = React.useState(0);
  const retry = React.useCallback(() => setAttempt((count) => count + 1), []);

  // What changes the crop to a size the page did not allow, or that a read-only crop forbids, is
  // refused here; the rest is the page's to hear.
  const sizing = ["drag", "pinch", "wheel", "step-key", "zoom-key", "zoom-input", "imperative"];
  const handleChange = (next: Crop, details: ImageCropperCropChangeDetails) => {
    const loaded = details.reason === "image-load";
    if (readOnly && !loaded) {
      details.cancel();
      return;
    }
    if (
      sizing.includes(details.reason) &&
      ((maxWidth !== undefined && next.width > maxWidth) ||
        (maxHeight !== undefined && next.height > maxHeight))
    ) {
      details.cancel();
      return;
    }
    latest.current = next;
    if (loaded) initial.current = next;
    onCropChange?.(next, details);
    // A crop the picture starts with, in the middle, that is already past a maximum is scaled down
    // about its middle, once, from the next tick. A `crop` or `defaultCrop` of the page's own stays.
    const over = Math.min(
      1,
      maxWidth === undefined ? 1 : maxWidth / next.width,
      maxHeight === undefined ? 1 : maxHeight / next.height,
    );
    if (loaded && over < 1 && crop === undefined && props.defaultCrop === undefined) {
      const width = Math.max(1, Math.round(next.width * over));
      const height = Math.max(1, Math.round(next.height * over));
      const fitted: Crop = {
        ...next,
        width,
        height,
        x: Math.round(next.x + (next.width - width) / 2),
        y: Math.round(next.y + (next.height - height) / 2),
      };
      initial.current = fitted;
      queueMicrotask(() => controller.setCrop(fitted, { reason: "aspect-ratio-change" }));
    }
  };

  const list: readonly RatioOption[] = ratios === true ? DEFAULT_RATIOS : ratios || [];
  const context: Context = {
    controller,
    source,
    hasSource: Boolean(shown),
    ratio,
    setRatio,
    ratios: list,
    readOnly,
    maxZoom: maxZoom ?? 10,
    shape,
    currentCrop: () => (crop ? complete(crop) : latest.current),
    reset,
    retry,
    output,
    onSave,
    onFileChange,
  };

  const showHandles = mode === "box" && !readOnly && handles !== false;
  const positions = Array.isArray(handles) ? handles : HANDLES;
  const wants = (name: "zoom" | "rotate" | "flip" | "reset") =>
    controls === true || (Array.isArray(controls) && controls.includes(name));

  return (
    <CropperContext.Provider value={context}>
      <ImageCropperPrimitive
        key={attempt}
        {...props}
        aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : messages.imageCropper)}
        aria-labelledby={ariaLabelledBy}
        src={shown}
        {...(crop === undefined ? null : { crop })}
        mode={mode}
        shape={shape}
        maxZoom={maxZoom}
        disabled={disabled}
        controller={controller}
        aspectRatio={ratio ?? undefined}
        onCropChange={handleChange}
        onCropCommit={onCropCommit}
        data-readonly={readOnly ? "" : undefined}
        className={cn(ROOT, SIZE[size], className)}
      >
        {(state) => {
          // Controls are for a picture that is there and can change: loading is fine; nothing, a failure and a
          // read-only crop have none.
          const usable = Boolean(shown) && !state.error && !readOnly;
          return (
            <StateContext.Provider value={state}>
              {children !== undefined ? (
                typeof children === "function" ? (
                  children(state)
                ) : (
                  children
                )
              ) : (
                <>
                  <ImageCropperViewport>
                    <ImageCropperImage alt={alt} />
                    <ImageCropperSelection>
                      <ImageCropperGrid visible={grid === true ? "drag" : grid || "never"} />
                    </ImageCropperSelection>
                    {showHandles
                      ? positions.map((position) => (
                          <ImageCropperHandle key={position} position={position} />
                        ))
                      : null}
                    <ImageCropperStatus />
                  </ImageCropperViewport>
                  {usable && list.length > 0 ? <ImageCropperRatios /> : null}
                  {usable && wants("zoom") ? <ImageCropperZoomRow /> : null}
                  {usable || (shown && (onFileChange || onSave)) ? (
                    <div
                      data-slot="image-cropper-actions"
                      className="flex flex-wrap items-center gap-2"
                    >
                      {usable && wants("rotate") ? (
                        <>
                          <ImageCropperRotate direction="counterclockwise" />
                          <ImageCropperRotate />
                        </>
                      ) : null}
                      {usable && wants("flip") ? (
                        <>
                          <ImageCropperFlip />
                          <ImageCropperFlip direction="vertical" />
                        </>
                      ) : null}
                      {usable && wants("reset") ? <ImageCropperReset /> : null}
                      {onFileChange || onSave ? (
                        <div className="ms-auto flex items-center gap-2">
                          {onFileChange && shown ? (
                            <ImageCropperFileButton onFileChange={onFileChange} />
                          ) : null}
                          {onSave && usable ? <ImageCropperSave /> : null}
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </>
              )}
            </StateContext.Provider>
          );
        }}
      </ImageCropperPrimitive>
    </CropperContext.Provider>
  );
}

type PartProps<T extends React.ElementType> = Omit<
  React.ComponentProps<T>,
  "className" | "render"
> & {
  className?: string;
};

/** The area the picture shows in. Its padding keeps the picture off its edges. */
function ImageCropperViewport({
  className,
  ...props
}: PartProps<typeof ImageCropperViewportPrimitive>) {
  const { readOnly } = useCropper();
  return (
    <ImageCropperViewportPrimitive
      data-readonly={readOnly ? "" : undefined}
      className={cn(VIEWPORT, className)}
      {...props}
    />
  );
}

/** The picture, from the root's `src` or `file`, turned and flipped. */
function ImageCropperImage({
  className,
  alt,
  ...props
}: PartProps<typeof ImageCropperImagePrimitive>) {
  const messages = useMessages();
  return (
    <ImageCropperImagePrimitive
      alt={alt ?? messages.imageCropper}
      className={cn("select-none", className)}
      {...props}
    />
  );
}

/**
 * The crop. A pointer drags it in a box; the arrow keys move it, with Shift ten times as far, plus
 * and minus zoom, and R turns the picture. Its name and the size it reads out follow the page's
 * language.
 */
function ImageCropperSelection({
  className,
  children,
  ref,
  ...props
}: PartProps<typeof ImageCropperSelectionPrimitive>) {
  const messages = useMessages();
  const { readOnly } = useCropper();
  const { crop } = useCropperState();
  const composed = useComposedRefs(
    ref,
    useSpokenValue(crop ? messages.imageCropperSelectionValue(crop) : undefined),
  );
  return (
    <ImageCropperSelectionPrimitive
      ref={composed}
      aria-label={messages.imageCropperSelection}
      aria-roledescription={messages.imageCropperSelectionRole}
      aria-readonly={readOnly ? true : undefined}
      data-readonly={readOnly ? "" : undefined}
      className={cn(SELECTION, className)}
      {...props}
    >
      {children}
    </ImageCropperSelectionPrimitive>
  );
}

/** Lines across the crop in thirds: while it is dragged, or `visible="always"`. */
function ImageCropperGrid({
  className,
  visible = "drag",
  ...props
}: PartProps<typeof ImageCropperGridPrimitive> & { visible?: "drag" | "always" | "never" }) {
  return (
    <ImageCropperGridPrimitive
      className={cn(
        GRID,
        visible === "always"
          ? "opacity-100"
          : visible === "never"
            ? "hidden"
            : "opacity-0 data-dragging:opacity-100",
        className,
      )}
      {...props}
    />
  );
}

/**
 * An edge or corner that resizes the crop in a box, placed on the crop by its `position`, a
 * compass point of the picture: `nw` is its top left whatever the direction of the page. Arrow keys
 * move its edges.
 */
function ImageCropperHandle({
  className,
  position,
  ref,
  ...props
}: PartProps<typeof ImageCropperHandlePrimitive> & { position: ImageCropperHandlePosition }) {
  const messages = useMessages();
  const { crop } = useCropperState();
  const composed = useComposedRefs(
    ref,
    useSpokenValue(crop ? messages.imageCropperHandleValue(crop) : undefined),
  );
  return (
    <ImageCropperHandlePrimitive
      ref={composed}
      position={position}
      aria-label={messages.imageCropperHandle[position]}
      aria-roledescription={messages.imageCropperHandleRole}
      className={cn(HANDLE, className)}
      {...props}
    />
  );
}

// The crop area and the handles say their size in English, written by the UI SDK each time the crop
// changes. This keeps the words of the page's language in their place: it writes them again after
// each change, and stops when the part goes.
function useSpokenValue(text: string | undefined): React.RefCallback<HTMLElement> {
  return React.useCallback(
    (element: HTMLElement | null) => {
      if (!element || text === undefined) return;
      const apply = () => {
        if (element.getAttribute("aria-valuetext") !== text) {
          element.setAttribute("aria-valuetext", text);
        }
      };
      apply();
      const observer = new MutationObserver(apply);
      observer.observe(element, { attributes: true, attributeFilter: ["aria-valuetext"] });
      return () => observer.disconnect();
    },
    [text],
  );
}

function stepFor(maxZoom: number) {
  return Math.max(0.1, (maxZoom - 1) / 8);
}

/**
 * The zoom: a range input from 1, the largest crop, to `maxZoom`, drawn like a Slider. It follows
 * the direction of the page, and says its level as a percentage.
 */
function ImageCropperZoom({
  className,
  style,
  disabled,
  ...props
}: PartProps<typeof ImageCropperZoomPrimitive>) {
  const messages = useMessages();
  const { maxZoom, readOnly } = useCropper();
  const { zoom } = useCropperState();
  const fill = Math.min(100, Math.max(0, ((zoom - 1) / Math.max(maxZoom - 1, 0.001)) * 100));
  return (
    <ImageCropperZoomPrimitive
      aria-label={messages.imageCropperZoom}
      disabled={readOnly || disabled}
      style={
        {
          "--ok-zoom-fill": `${fill}%`,
          ...(typeof style === "object" ? style : null),
        } as React.CSSProperties
      }
      className={cn(ZOOM, className)}
      {...props}
    />
  );
}

/** A button that zooms in or out by a step, about the middle of the crop. */
function ImageCropperZoomButton({
  direction = "in",
  className,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "children" | "onClick"> & {
  direction?: "in" | "out";
}) {
  const messages = useMessages();
  const { controller, maxZoom, readOnly } = useCropper();
  const { zoom, loading, error, disabled } = useCropperState();
  const atEnd = direction === "in" ? zoom >= maxZoom : zoom <= 1;
  return (
    <Button
      type="button"
      variant="secondary"
      size="icon"
      data-slot="image-cropper-zoom-button"
      data-direction={direction}
      aria-label={direction === "in" ? messages.imageCropperZoomIn : messages.imageCropperZoomOut}
      disabled={readOnly || loading || error || disabled || atEnd}
      className={className}
      onClick={() =>
        controller.setZoom(zoom + (direction === "in" ? 1 : -1) * stepFor(maxZoom), {
          reason: "zoom-input",
        })
      }
      {...props}
    >
      <Icon icon={direction === "in" ? ZoomInIcon : ZoomOutIcon} />
    </Button>
  );
}

/** Zoom out, the zoom range, zoom in: the row the default layout puts under the picture. */
function ImageCropperZoomRow({ className }: { className?: string }) {
  return (
    <div data-slot="image-cropper-zoom-row" className={cn("flex items-center gap-2", className)}>
      <ImageCropperZoomButton direction="out" />
      <ImageCropperZoom />
      <ImageCropperZoomButton direction="in" />
    </div>
  );
}

/**
 * A button that turns the picture a quarter clockwise, or `direction="counterclockwise"`. R does the
 * same from the keyboard, with Shift to turn back. The arrow does not mirror in a page
 * that reads from the end: a turn clockwise is the same turn for everyone.
 */
function ImageCropperRotate({
  direction = "clockwise",
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onClick"> & {
  direction?: "clockwise" | "counterclockwise";
}) {
  const messages = useMessages();
  const { controller, readOnly } = useCropper();
  const { loading, error, disabled } = useCropperState();
  const back = direction === "counterclockwise";
  const label = back ? messages.imageCropperRotateBack : messages.imageCropperRotate;
  const icon = <Icon icon={back ? RotateLeftIcon : RotateRightIcon} />;
  if (back) {
    return (
      <Button
        type="button"
        variant="secondary"
        size="icon"
        data-slot="image-cropper-rotate"
        data-direction="counterclockwise"
        aria-label={label}
        disabled={readOnly || loading || error || disabled}
        className={className}
        onClick={(event) =>
          controller.rotate(-1, { reason: "rotate-press", event: event.nativeEvent })
        }
        {...props}
      >
        {children ?? icon}
      </Button>
    );
  }
  return (
    <ImageCropperRotatePrimitive
      aria-label={label}
      disabled={readOnly || undefined}
      render={
        <Button type="button" variant="secondary" size="icon" className={className} {...props} />
      }
    >
      {children ?? icon}
    </ImageCropperRotatePrimitive>
  );
}

/** A button that mirrors the picture left to right, or top to bottom with `direction="vertical"`. */
function ImageCropperFlip({
  direction = "horizontal",
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onClick"> & {
  direction?: ImageCropperFlipDirection;
}) {
  const messages = useMessages();
  const { readOnly } = useCropper();
  return (
    <ImageCropperFlipPrimitive
      direction={direction}
      aria-label={
        direction === "vertical"
          ? messages.imageCropperFlipVertical
          : messages.imageCropperFlipHorizontal
      }
      disabled={readOnly || undefined}
      render={
        <Button type="button" variant="secondary" size="icon" className={className} {...props} />
      }
    >
      {children ?? <Icon icon={direction === "vertical" ? FlipVerticalIcon : FlipHorizontalIcon} />}
    </ImageCropperFlipPrimitive>
  );
}

/** A button that puts the crop, the turn, the flip and the ratio back as they were when the picture loaded. */
function ImageCropperReset({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onClick">) {
  const messages = useMessages();
  const { reset, readOnly } = useCropper();
  const { loading, error, disabled } = useCropperState();
  return (
    <Button
      type="button"
      variant="secondary"
      data-slot="image-cropper-reset"
      disabled={readOnly || loading || error || disabled}
      className={className}
      onClick={reset}
      {...props}
    >
      {children ?? (
        <>
          <Icon icon={RefreshIcon} data-icon="inline-start" />
          {messages.imageCropperReset}
        </>
      )}
    </Button>
  );
}

/**
 * A list of aspect ratios to choose from, with one pressed. It follows the cropper's own ratio, so
 * it changes the crop to fit the ratio about its middle. Pass `ratios` to name them, or `true` for
 * free, 1:1, 4:3 and 16:9.
 */
function ImageCropperRatios({
  ratios,
  className,
}: {
  ratios?: readonly RatioOption[];
  className?: string;
}) {
  const messages = useMessages();
  const { ratio, setRatio, ratios: own, readOnly } = useCropper();
  const { disabled, loading } = useCropperState();
  const options = (ratios ?? own).map((option) => {
    const value = typeof option === "object" && option !== null ? option.value : option;
    const label =
      typeof option === "object" && option !== null && option.label !== undefined
        ? option.label
        : value === null
          ? messages.imageCropperRatioFree
          : ratioLabel(value);
    return { key: value === null ? "free" : String(value), value, label };
  });
  const current = ratio === null ? "free" : String(ratio);
  return (
    <ToggleGroup
      aria-label={messages.imageCropperRatios}
      data-slot="image-cropper-ratios"
      variant="soft"
      size="sm"
      spacing={1}
      deselectable={false}
      disabled={readOnly || disabled || loading}
      value={[current]}
      onValueChange={(next) => {
        const found = options.find((option) => option.key === next[0]);
        if (found) setRatio(found.value);
      }}
      className={cn("flex-wrap", className)}
    >
      {options.map((option) => (
        <ToggleGroupItem key={option.key} value={option.key}>
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

/**
 * A button that cuts the crop out of the picture, in the root's `shape`, and passes the result and
 * the crop to `onSave`. `output` sets the type, the quality, the size and what comes back: a
 * `File`, a `Blob`, a data URL or a canvas. A promise from `onSave` keeps the button busy.
 */
function ImageCropperSave<K extends ExportKind = "file">({
  onSave,
  output,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onClick"> & {
  onSave?: (result: ExportResults[K], crop: Crop) => unknown;
  output?: CropOutput<K>;
}) {
  const messages = useMessages();
  const context = useCropper();
  const { loading, error, disabled } = useCropperState();
  const handler = (onSave ?? context.onSave) as SaveHandler | undefined;
  const options = (output ?? context.output) as CropOutput | undefined;
  async function save() {
    const crop = context.currentCrop();
    if (!crop || !context.source) return;
    const result = await exportCrop(context.source, crop, {
      shape: context.shape,
      ...options,
    });
    await handler?.(result, crop);
  }
  return (
    <Button
      type="button"
      data-slot="image-cropper-save"
      disabled={loading || error || disabled || !context.hasSource}
      className={className}
      onClick={save}
      {...props}
    >
      {children ?? messages.imageCropperSave}
    </Button>
  );
}

/** A button that opens the file picker for an image and passes the file chosen to `onFileChange`. */
function ImageCropperFileButton({
  onFileChange,
  accept = "image/*",
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onClick"> & {
  onFileChange: (file: File) => void;
  accept?: string;
}) {
  const messages = useMessages();
  const input = React.useRef<HTMLInputElement>(null);
  return (
    <>
      <Button
        type="button"
        variant="secondary"
        data-slot="image-cropper-file-button"
        className={className}
        onClick={() => input.current?.click()}
        {...props}
      >
        {children ?? (
          <>
            <Icon icon={ImageAddIcon} data-icon="inline-start" />
            {messages.imageCropperChoose}
          </>
        )}
      </Button>
      <input
        ref={input}
        type="file"
        accept={accept}
        hidden
        tabIndex={-1}
        onChange={(event) => {
          const chosen = event.currentTarget.files?.[0];
          // Cleared, so choosing the same file again still counts.
          event.currentTarget.value = "";
          if (chosen) onFileChange(chosen);
        }}
      />
    </>
  );
}

/**
 * What covers the picture while it is not there: a loader while it loads, a message and a retry
 * when it failed, or an invitation to choose one when there is no `src` yet.
 */
function ImageCropperStatus({ className }: { className?: string }) {
  const messages = useMessages();
  const { hasSource, retry, onFileChange } = useCropper();
  const { loading, error } = useCropperState();
  if (!hasSource) {
    return (
      <div data-slot="image-cropper-status" data-state="empty" className={cn(STATUS, className)}>
        <Icon icon={ImageAddIcon} size={28} />
        <p>{messages.imageCropperEmpty}</p>
        {onFileChange ? <ImageCropperFileButton onFileChange={onFileChange} /> : null}
      </div>
    );
  }
  if (error) {
    return (
      <div
        role="alert"
        data-slot="image-cropper-status"
        data-state="error"
        className={cn(STATUS, className)}
      >
        <Icon icon={ImageOffIcon} size={28} />
        <p>{messages.imageCropperError}</p>
        <Button type="button" variant="secondary" size="sm" onClick={retry}>
          {messages.tryAgain}
        </Button>
      </div>
    );
  }
  if (loading) {
    return (
      <div data-slot="image-cropper-status" data-state="loading" className={cn(STATUS, className)}>
        <Loader label={messages.loading} />
      </div>
    );
  }
  return null;
}

export {
  ImageCropper,
  ImageCropperFileButton,
  ImageCropperFlip,
  ImageCropperGrid,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperRatios,
  ImageCropperReset,
  ImageCropperRotate,
  ImageCropperSave,
  ImageCropperSelection,
  ImageCropperStatus,
  ImageCropperViewport,
  ImageCropperZoom,
  ImageCropperZoomButton,
  ImageCropperZoomRow,
  createImageCropperController,
  exportCrop,
  ratioLabel,
  useImageCropperState,
};
export type {
  CropOutput,
  ExportKind,
  ExportResults,
  ImageCropperProps,
  RatioOption,
  Size as ImageCropperSize,
};
export type {
  ImageCrop,
  ImageCropperController,
  ImageCropperCropChangeDetails,
  ImageCropperHandlePosition,
} from "@ui-sdk/react/image-cropper";
