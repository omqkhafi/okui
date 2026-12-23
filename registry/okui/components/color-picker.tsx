// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  contrastRatio,
  colorDistance,
  convertColor,
  formatColor,
  parseColor,
} from "@ui-sdk/react/color";
import {
  ColorPicker as ColorPickerPrimitive,
  ColorPickerArea as ColorPickerAreaPrimitive,
  ColorPickerAreaCanvas as ColorPickerAreaCanvasPrimitive,
  ColorPickerAreaThumb as ColorPickerAreaThumbPrimitive,
  ColorPickerChannelInput as ColorPickerChannelInputPrimitive,
  ColorPickerEyeDropper as ColorPickerEyeDropperPrimitive,
  ColorPickerInput as ColorPickerInputPrimitive,
  ColorPickerSlider as ColorPickerSliderPrimitive,
  ColorPickerSliderThumb as ColorPickerSliderThumbPrimitive,
  ColorPickerSwatch as ColorPickerSwatchPrimitive,
  ColorPickerSwatches as ColorPickerSwatchesPrimitive,
  ColorPickerSwatchItem as ColorPickerSwatchItemPrimitive,
  createColorPickerController,
} from "@ui-sdk/react/color-picker";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";
import { AnimatePresence, LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { buttonVariants } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { fieldClass, inputGroupVariants, GROUP_VARIANT } from "@/components/okui/input";
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
import {
  BARE_CONTROL,
  CHIP_BOX,
  chipSize,
  controlSize,
  FIELD_BOX,
  fieldFocus,
  fieldStep,
  LIST_SURFACE,
  type ControlSize,
} from "@/lib/okui/control";
import { AddIcon } from "@/lib/okui/icons/add";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CloseIcon } from "@/lib/okui/icons/close";
import { EyedropperIcon } from "@/lib/okui/icons/eyedropper";
import { TONE } from "@/lib/okui/tone";
import { cn } from "@/lib/utils";

type Space = "hsv" | "hsl" | "srgb" | "oklch";
type Channel =
  | "hue"
  | "saturation"
  | "brightness"
  | "lightness"
  | "chroma"
  | "red"
  | "green"
  | "blue"
  | "alpha";
type Format = "hex" | "srgb" | "hsl" | "oklch";
type Size = "xs" | "sm" | "default" | "lg" | "xl" | "2xl";

// Component tokens (rule 13), set on the root and read by its parts:
//   --ok-color-picker-width  how wide the picker is, the area and the rows under it
//   --ok-color-picker-area   how tall the area is
// The size of the root is the size of its swatch trigger (a control size). The panel keeps three
// widths: `xs` and `sm` read the small one, `default` the middle, `lg` and above the large one. Class
// names are written out in full, since Tailwind finds classes by reading the source.
const SMALL = "[--ok-color-picker-width:16rem] [--ok-color-picker-area:7.5rem]";
const MIDDLE = "[--ok-color-picker-width:20rem] [--ok-color-picker-area:10rem]";
const LARGE = "[--ok-color-picker-width:24rem] [--ok-color-picker-area:13rem]";
const SIZE: Record<Size, string> = {
  xs: SMALL,
  sm: SMALL,
  default: MIDDLE,
  lg: LARGE,
  xl: LARGE,
  "2xl": LARGE,
};

// The trigger is at least the height of its control size: with no label it holds one line of text
// and its swatch, and `min-h` lets a label line make it taller.
const TRIGGER_MIN: Record<ControlSize, string> = {
  xs: "min-h-(--ok-control-xs)",
  sm: "min-h-(--ok-control-sm)",
  md: "min-h-(--ok-control-md)",
  lg: "min-h-(--ok-control-lg)",
  xl: "min-h-(--ok-control-xl)",
  "2xl": "min-h-(--ok-control-2xl)",
};

// What each space edits: the two channels of the area, the channel of the first slider and the
// channels of the number inputs, in the order they are written.
const SPACES: Record<
  Space,
  { x: Channel; y: Channel; slider: Channel; channels: readonly Channel[] }
> = {
  hsv: {
    x: "saturation",
    y: "brightness",
    slider: "hue",
    channels: ["hue", "saturation", "brightness"],
  },
  hsl: {
    x: "saturation",
    y: "lightness",
    slider: "hue",
    channels: ["hue", "saturation", "lightness"],
  },
  srgb: { x: "red", y: "green", slider: "blue", channels: ["red", "green", "blue"] },
  oklch: { x: "chroma", y: "lightness", slider: "hue", channels: ["lightness", "chroma", "hue"] },
};

// The formats the format button goes through, and what each is called on the button.
// The sign that goes after a channel's number, where it has one.
const UNIT: Partial<Record<Channel, string>> = {
  hue: "°",
  saturation: "%",
  brightness: "%",
  lightness: "%",
  alpha: "%",
};

const FORMATS: readonly Format[] = ["hex", "srgb", "hsl", "oklch"];
const FORMAT_NAME: Record<Format, string> = { hex: "HEX", srgb: "RGB", hsl: "HSL", oklch: "OKLCH" };

// Sliders and the area keep their direction in every page: a color runs from one corner to the
// other the same way for everyone, and the thumb is placed from the same side as its gradient.
const AREA = [
  "relative block h-(--ok-color-picker-area) w-full touch-none rounded-(--ok-radius-control)",
  // An area painted by a canvas has no gradient: what lies outside the gamut shows a quiet fill.
  "[background:var(--color-area-background,color-mix(in_oklab,var(--foreground)_6%,transparent))] ring-1 ring-foreground/10 ring-inset",
  "data-disabled:opacity-50",
].join(" ");

// OKLCH's hue track is drawn at the lightness and chroma of the color, which turns grey when the
// chroma is nil. It keeps a little chroma so the track still shows every hue. It runs the same way
// as the other tracks: from the start side to the end side.
const HUE_TRACK =
  "[background:linear-gradient(to_right,oklch(from_var(--color-picker-color)_l_max(c,0.12)_0/1),oklch(from_var(--color-picker-color)_l_max(c,0.12)_60/1),oklch(from_var(--color-picker-color)_l_max(c,0.12)_120/1),oklch(from_var(--color-picker-color)_l_max(c,0.12)_180/1),oklch(from_var(--color-picker-color)_l_max(c,0.12)_240/1),oklch(from_var(--color-picker-color)_l_max(c,0.12)_300/1),oklch(from_var(--color-picker-color)_l_max(c,0.12)_360/1))] rtl:[background:linear-gradient(to_left,oklch(from_var(--color-picker-color)_l_max(c,0.12)_0/1),oklch(from_var(--color-picker-color)_l_max(c,0.12)_60/1),oklch(from_var(--color-picker-color)_l_max(c,0.12)_120/1),oklch(from_var(--color-picker-color)_l_max(c,0.12)_180/1),oklch(from_var(--color-picker-color)_l_max(c,0.12)_240/1),oklch(from_var(--color-picker-color)_l_max(c,0.12)_300/1),oklch(from_var(--color-picker-color)_l_max(c,0.12)_360/1))]";

// The hue track of HSV and HSL shows every hue at full strength, however grey the color is.
const HUE_TRACK_HSL =
  "[background:linear-gradient(to_right,hsl(0_100%_50%),hsl(60_100%_50%),hsl(120_100%_50%),hsl(180_100%_50%),hsl(240_100%_50%),hsl(300_100%_50%),hsl(360_100%_50%))] rtl:[background:linear-gradient(to_left,hsl(0_100%_50%),hsl(60_100%_50%),hsl(120_100%_50%),hsl(180_100%_50%),hsl(240_100%_50%),hsl(300_100%_50%),hsl(360_100%_50%))]";

const SLIDER = [
  "relative block h-3 w-full touch-none rounded-(--ok-radius-control)",
  "[background:var(--color-slider-background)] ring-1 ring-foreground/10 ring-inset",
  "data-[channel=alpha]:[background:var(--color-slider-background),repeating-conic-gradient(#d4d4d8_0%_25%,#ffffff_0%_50%)_0_0/8px_8px]",
  "data-[orientation=vertical]:h-(--ok-color-picker-area) data-[orientation=vertical]:w-3",
  "data-disabled:opacity-50",
].join(" ");

// A thumb is a ring around the color under it, with a dark edge outside, so it is seen on any color.
const THUMB = [
  "absolute size-5 [translate:-50%_-50%] rounded-(--ok-radius-control) border-2 border-white",
  "bg-(--color-picker-color) shadow-[0_0_0_1px_rgb(0_0_0/0.35),0_1px_3px_rgb(0_0_0/0.4)]",
  "transition-[scale] duration-(--ok-dur-hover) ease-(--ok-ease-out) active:scale-110",
  "ok-focus-ring",
  "data-[orientation=horizontal]:top-1/2 data-[orientation=vertical]:start-1/2",
  "data-disabled:cursor-not-allowed",
].join(" ");

// A color that has some transparency shows on a checkerboard. It is a picture of transparency, so it
// is the same in both themes. The class is written out whole, since Tailwind reads the source.
const COLOR_FILL =
  "[background:linear-gradient(var(--color-picker-color),var(--color-picker-color)),repeating-conic-gradient(#d4d4d8_0%_25%,#ffffff_0%_50%)_0_0/8px_8px]";

const SWATCH_FILL = cn("block shrink-0 ring-1 ring-foreground/15 ring-inset", COLOR_FILL);

const SWATCH = cn(SWATCH_FILL, "size-9 rounded-(--ok-radius-control)");

// The swatch in a trigger, and in the header that takes its place, is a chip of the trigger's size:
// the control less the room above and below, a square, with the corners of the control less that room.
const CHIP_SWATCH: Record<ControlSize, string> = {
  xs: "size-(--ok-chip-xs)",
  sm: "size-(--ok-chip-sm)",
  md: "size-(--ok-chip-md)",
  lg: "size-(--ok-chip-lg)",
  xl: "size-(--ok-chip-xl)",
  "2xl": "size-(--ok-chip-2xl)",
};

const SWATCH_ITEM = cn(
  "ok-press block size-6 shrink-0 cursor-pointer rounded-(--ok-radius-control) border-0 p-0 ring-1 ring-foreground/15 ring-inset",
  "transition-[outline-color] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "data-selected:[outline:2px_solid_var(--foreground)] data-selected:[outline-offset:2px]",
  "ok-focus-ring",
  "data-disabled:cursor-not-allowed data-disabled:opacity-50",
  COLOR_FILL,
);

// What opens from the swatch is the overlay level, the same surface as a Popover. Its parts draw
// no box or shadow of their own beyond fill steps. `--ok-edge` is the divider color of the rows.
const POPUP = cn(LIST_SURFACE, "overflow-auto p-0 [--ok-edge:var(--border-strong,var(--border))]");

// The icon of a Button reads its size's bundle; a part that wants its own icon size sets the Button's
// icon token and takes it back through this class, which replaces the bundle's.
const OWN_ICON = "[&_svg:not([class*='size-'])]:size-(--ok-button-icon)";

// The buttons of the header are as tall as the swatch, and sit the same distance from the edge.
const HEAD_BUTTON = `size-7 bg-(--ok-fill-2) [--ok-button-icon:1rem] [--ok-radius-self:var(--ok-radius-control-sm)] ${OWN_ICON}`;

// The swatch that opens the popup is a field: a fill step with no edge, or no box at all. It is a
// button, so its focus mark is drawn whenever the keyboard is on it, and a bare one always has the
// line under it (it has no caret to show the focus).
const TRIGGER =
  "ok-press ok-text pointer-events-auto inline-flex max-w-full cursor-pointer items-center justify-start text-start whitespace-nowrap";

// The text of the trigger: the color itself at the size of a control, and the optional label above it
// one step smaller, as a chip's text is.
const TRIGGER_TEXT = "max-w-full truncate font-medium ok-figures tabular-nums";

const PANEL =
  "flex w-(--ok-color-picker-width) max-w-full flex-col gap-3 [--ok-edge:var(--border-strong,var(--border))]";

// In a popup the panel is as wide as the area plus the room on each side, and the header runs edge to edge.
const POPUP_PANEL =
  "flex w-[calc(var(--ok-color-picker-width)+1.5rem)] max-w-full flex-col group-data-[presentation=sheet]/popup:mx-auto";

/** The swatch and the color written beside it, with the label above when there is one. */
function Readout({ step, label, shown }: { step: ControlSize; label?: string; shown: string }) {
  return (
    <>
      <ColorPickerSwatchPrimitive className={cn(SWATCH_FILL, CHIP_SWATCH[step], CHIP_BOX)} />
      <span className="flex min-w-0 flex-col items-start">
        {label ? (
          <span className={cn("max-w-full truncate text-muted-foreground", chipSize(step).text)}>
            {label}
          </span>
        ) : null}
        <span dir="ltr" className={cn(TRIGGER_TEXT, controlSize(step).text)}>
          {shown}
        </span>
      </span>
    </>
  );
}

type Context = {
  space: Space;
  gamut: "srgb" | "p3" | false;
  /** The value the picker holds now, as written. */
  current: string;
};

const ColorPickerContext = React.createContext<Context>({
  space: "hsv",
  gamut: "srgb",
  current: "#000000",
});

// ---------------------------------------------------------------------------------------------
// Reading a color
// ---------------------------------------------------------------------------------------------

type Parsed = ReturnType<typeof parseColor>;

/** Where a channel stands in a color, in the units people read it in. */
function reading(color: NonNullable<Parsed>, space: Space, channel: Channel): string {
  if (channel === "alpha") return `${Math.round(color.alpha * 100)}%`;
  const own = convertColor(color, space);
  const at = (index: number) => own.coords[index] ?? 0;
  switch (channel) {
    case "hue":
      return `${Math.round(space === "oklch" ? at(2) : at(0))}°`;
    case "saturation":
      return `${Math.round(at(1))}%`;
    case "brightness":
      return `${Math.round(at(2))}%`;
    case "lightness":
      return space === "oklch" ? `${Math.round(at(0) * 100)}%` : `${Math.round(at(2))}%`;
    case "chroma":
      return at(1).toFixed(2);
    case "red":
      return `${Math.round(at(0) * 255)}`;
    case "green":
      return `${Math.round(at(1) * 255)}`;
    case "blue":
      return `${Math.round(at(2) * 255)}`;
  }
}

/** The color laid over a background, so that a translucent one is measured as it looks. */
function over(foreground: NonNullable<Parsed>, background: NonNullable<Parsed>) {
  const top = convertColor(foreground, "srgb");
  const bottom = convertColor(background, "srgb");
  const coords = [0, 1, 2].map(
    (index) => (top.coords[index] ?? 0) * top.alpha + (bottom.coords[index] ?? 0) * (1 - top.alpha),
  ) as [number, number, number];
  return { space: "srgb" as const, coords, alpha: 1 };
}

/** What a contrast ratio earns under WCAG 2: 7 is AAA, 4.5 is AA, 3 is enough for large text. */
function grade(ratio: number): "aaa" | "aa" | "aaLarge" | "fail" {
  if (ratio >= 7) return "aaa";
  if (ratio >= 4.5) return "aa";
  if (ratio >= 3) return "aaLarge";
  return "fail";
}

const GRADE_TONE = {
  aaa: TONE.success.soft,
  aa: TONE.success.soft,
  aaLarge: TONE.warning.soft,
  fail: TONE.destructive.soft,
} as const;

// ---------------------------------------------------------------------------------------------
// The OKLCH area
// ---------------------------------------------------------------------------------------------

// Linear sRGB to linear Display P3, through XYZ (D65).
const P3_FROM_SRGB = (() => {
  const xyz = [
    [0.4124564, 0.3575761, 0.1804375],
    [0.2126729, 0.7151522, 0.072175],
    [0.0193339, 0.119192, 0.9503041],
  ];
  const p3 = [
    [2.4934969, -0.9313836, -0.4027108],
    [-0.829489, 1.7626641, 0.0236247],
    [0.0358458, -0.0761724, 0.9568845],
  ];
  return p3.map((row) => [0, 1, 2].map((c) => row.reduce((sum, v, k) => sum + v * xyz[k]![c]!, 0)));
})();

const encode = (value: number) => {
  const v = Math.min(1, Math.max(0, value));
  return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
};

/** Paints chroma across and lightness up at one hue, at the pixels the screen has, with a soft edge. */
function paintOklch(canvas: HTMLCanvasElement, hue: number, p3: boolean) {
  const scale = Math.min(2, window.devicePixelRatio || 1);
  const width = Math.max(2, Math.round(canvas.clientWidth * scale));
  const height = Math.max(2, Math.round(canvas.clientHeight * scale));
  const context = canvas.getContext("2d", { colorSpace: p3 ? "display-p3" : "srgb" });
  if (!context) return;
  canvas.width = width;
  canvas.height = height;
  const image = context.createImageData(width, height, {
    colorSpace: p3 ? "display-p3" : "srgb",
  });
  const rtl = getComputedStyle(canvas).direction === "rtl";
  const angle = (hue * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const matrix = P3_FROM_SRGB;
  const sub = [0.25, 0.75];
  const rgb = [0, 0, 0];
  for (let row = 0; row < height; row++) {
    for (let column = 0; column < width; column++) {
      let inside = 0;
      let red = 0;
      let green = 0;
      let blue = 0;
      for (const down of sub) {
        const lightness = 1 - (row + down) / height;
        for (const across of sub) {
          const along = (column + across) / width;
          const chroma = (rtl ? 1 - along : along) * 0.4;
          const a = chroma * cos;
          const b = chroma * sin;
          const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
          const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
          const n = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
          let r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * n;
          let g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * n;
          let bl = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * n;
          if (p3) {
            rgb[0] = matrix[0]![0]! * r + matrix[0]![1]! * g + matrix[0]![2]! * bl;
            rgb[1] = matrix[1]![0]! * r + matrix[1]![1]! * g + matrix[1]![2]! * bl;
            rgb[2] = matrix[2]![0]! * r + matrix[2]![1]! * g + matrix[2]![2]! * bl;
            r = rgb[0]!;
            g = rgb[1]!;
            bl = rgb[2]!;
          }
          if (r < -1e-4 || r > 1.0001 || g < -1e-4 || g > 1.0001 || bl < -1e-4 || bl > 1.0001) {
            continue;
          }
          inside++;
          red += r;
          green += g;
          blue += bl;
        }
      }
      const at = (row * width + column) * 4;
      if (inside === 0) continue;
      image.data[at] = Math.round(encode(red / inside) * 255);
      image.data[at + 1] = Math.round(encode(green / inside) * 255);
      image.data[at + 2] = Math.round(encode(blue / inside) * 255);
      image.data[at + 3] = Math.round((inside / 4) * 255);
    }
  }
  context.putImageData(image, 0, 0);
}

/** The area of OKLCH: its gamut edge is a curve, so it is painted pixel by pixel at full resolution. */
function OklchCanvas({ hue, p3 }: { hue: number; p3: boolean }) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  React.useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let frame = 0;
    const paint = () => {
      frame = 0;
      paintOklch(canvas, hue, p3);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    schedule();
    const observer =
      typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(schedule);
    observer?.observe(canvas);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [hue, p3]);
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      data-slot="color-picker-area-canvas"
      className="pointer-events-none absolute inset-0 size-full rounded-[inherit]"
    />
  );
}

// ---------------------------------------------------------------------------------------------
// Parts
// ---------------------------------------------------------------------------------------------

type PartProps<Part extends React.ElementType> = Omit<
  React.ComponentProps<Part>,
  "children" | "className"
> & { className?: string };

type AreaProps = PartProps<typeof ColorPickerAreaPrimitive> & {
  /** Paints the area pixel by pixel. It is what OKLCH needs, and it is on in that space. */
  canvas?: boolean;
  children?: React.ReactNode;
};

/** A surface for two channels at once, with its thumb. */
function ColorPickerArea({ className, canvas, x, y, children, ...props }: AreaProps) {
  const { space, current, gamut } = React.useContext(ColorPickerContext);
  const messages = useMessages();
  const across = x ?? SPACES[space].x;
  const up = y ?? SPACES[space].y;
  const color = parseColor(current);
  const spoken = color
    ? messages.colorAreaValue(
        `${messages.colorChannel[across]} ${reading(color, space, across)}`,
        `${messages.colorChannel[up]} ${reading(color, space, up)}`,
      )
    : undefined;
  // The area, its thumb and its gradient all follow the direction of the page, as the part does.
  const chromaOverLightness = space === "oklch" && across === "chroma" && up === "lightness";
  const hue = color ? convertColor(color, "oklch").coords[2] : 0;
  return (
    <ColorPickerAreaPrimitive x={across} y={up} className={cn(AREA, className)} {...props}>
      {(canvas ?? space === "oklch") ? (
        chromaOverLightness ? (
          <OklchCanvas hue={Number.isFinite(hue) ? (hue ?? 0) : 0} p3={gamut !== "srgb"} />
        ) : (
          <ColorPickerAreaCanvasPrimitive className="absolute inset-0 size-full rounded-[inherit]" />
        )
      ) : null}
      <ColorPickerAreaThumbPrimitive
        aria-label={messages.colorArea}
        // The part names itself "2D slider" and speaks its value in English.
        aria-roledescription={messages.colorAreaRole}
        aria-valuetext={spoken}
        className={THUMB}
      />
      {children}
    </ColorPickerAreaPrimitive>
  );
}

type SliderProps = PartProps<typeof ColorPickerSliderPrimitive>;

/** A track for one channel, with its thumb. */
function ColorPickerSlider({ className, channel, ...props }: SliderProps) {
  const { space } = React.useContext(ColorPickerContext);
  const messages = useMessages();
  const own = channel ?? SPACES[space].slider;
  return (
    <ColorPickerSliderPrimitive
      channel={own}
      className={cn(
        SLIDER,
        own === "hue" && (space === "oklch" ? HUE_TRACK : space === "srgb" ? null : HUE_TRACK_HSL),
        className,
      )}
      {...props}
    >
      <ColorPickerSliderThumbPrimitive
        aria-label={messages.colorChannel[own]}
        // A number with its sign, in every language, instead of the English "199 degrees".
        render={(thumbProps, state) => (
          <div
            {...thumbProps}
            aria-valuetext={`${Math.round(state.channelValue)}${UNIT[own] ?? ""}`}
          />
        )}
        className={THUMB}
      />
    </ColorPickerSliderPrimitive>
  );
}

type SwatchProps = PartProps<typeof ColorPickerSwatchPrimitive>;

/** The color itself, on a checkerboard so that a translucent one is seen as translucent. */
function ColorPickerSwatch({ className, ...props }: SwatchProps) {
  return <ColorPickerSwatchPrimitive className={cn(SWATCH, className)} {...props} />;
}

type FieldLookProps = {
  /** How the field looks: `soft` (default), a fill with no edge, or `bare`, with no box. */
  variant?: FieldVariant;
  /** Whether the field draws a soft halo around its edge while it has the keyboard focus. */
  focusRing?: boolean;
  /** A `bare` field only: a thin line under the text while it has the keyboard focus. */
  focusLine?: boolean;
};

type InputProps = Omit<React.ComponentProps<typeof ColorPickerInputPrimitive>, "className"> &
  FieldLookProps & { className?: string };

/** A text field that reads any CSS color when Enter is pressed or the field is left. */
function ColorPickerInput({
  className,
  variant: ownVariant,
  focusRing: ownRing,
  focusLine = false,
  ...props
}: InputProps) {
  const messages = useMessages();
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  return (
    <ColorPickerInputPrimitive
      aria-label={messages.colorInput}
      dir="ltr"
      spellCheck={false}
      autoComplete="off"
      data-variant={variant}
      className={cn(
        fieldClass({
          size: "sm",
          variant,
          focusRing,
          focusLine,
          fullWidth: true,
        }),
        className,
      )}
      {...props}
    />
  );
}

type ChannelInputProps = Omit<
  React.ComponentProps<typeof ColorPickerChannelInputPrimitive>,
  "className"
> &
  FieldLookProps & { className?: string };

/** A number field for one channel, in the units people read it in. */
function ColorPickerChannelInput({
  className,
  channel,
  variant: ownVariant,
  focusRing: ownRing,
  focusLine = false,
  ...props
}: ChannelInputProps) {
  const messages = useMessages();
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  return (
    <ColorPickerChannelInputPrimitive
      channel={channel}
      aria-label={channel ? messages.colorChannel[channel] : undefined}
      dir="ltr"
      data-variant={variant}
      className={cn(
        fieldClass({
          size: "sm",
          variant,
          focusRing,
          focusLine,
          fullWidth: true,
        }),
        "px-1.5 text-center",
        className,
      )}
      {...props}
    />
  );
}

type EyeDropperProps = Omit<
  React.ComponentProps<typeof ColorPickerEyeDropperPrimitive>,
  "className" | "children"
> & { className?: string };

/** Picks a color from anywhere on the screen. It is hidden where the browser cannot. */
function ColorPickerEyeDropper({ className, ...props }: EyeDropperProps) {
  const messages = useMessages();
  return (
    <ColorPickerEyeDropperPrimitive
      aria-label={messages.colorEyeDropper}
      className={cn(
        buttonVariants({ variant: "ghost", size: "icon-sm" }),
        `size-8 bg-(--ok-fill-2) [--ok-button-icon:1.125rem] ${OWN_ICON} data-unsupported:hidden`,
        className,
      )}
      {...props}
    >
      <Icon icon={EyedropperIcon} />
    </ColorPickerEyeDropperPrimitive>
  );
}

type SwatchesProps = Omit<
  React.ComponentProps<typeof ColorPickerSwatchesPrimitive>,
  "className"
> & {
  className?: string;
};

/** A list of preset colors: one tab stop, and the arrow keys move between them. */
function ColorPickerSwatches({ className, ...props }: SwatchesProps) {
  return (
    <ColorPickerSwatchesPrimitive
      className={cn("flex flex-wrap items-center gap-2 p-1", className)}
      {...props}
    />
  );
}

type SwatchItemProps = PartProps<typeof ColorPickerSwatchItemPrimitive>;

/** One preset color. It is selected while the picker holds that color, however either is written. */
function ColorPickerSwatchItem({ className, value, ...props }: SwatchItemProps) {
  return (
    <ColorPickerSwatchItemPrimitive
      value={value}
      aria-label={undefined}
      className={cn(SWATCH_ITEM, className)}
      {...props}
    />
  );
}

// Motion loads on demand, as in Button: the features arrive after the first paint.
const loadFeatures = () => import("motion/react").then((mod) => mod.domAnimation);

/** The name of the format, which blurs and slides into the next one when it changes. */
function FormatName({ name }: { name: string }) {
  return (
    <LazyMotion features={loadFeatures}>
      <MotionConfig reducedMotion="user">
        <span className="relative grid place-items-center overflow-hidden">
          <AnimatePresence initial={false} mode="popLayout">
            <m.span
              key={name}
              initial={{ opacity: 0, filter: "blur(4px)", y: 6 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              exit={{ opacity: 0, filter: "blur(4px)", y: -6 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            >
              {name}
            </m.span>
          </AnimatePresence>
        </span>
      </MotionConfig>
    </LazyMotion>
  );
}

// What the number fields of a format hold: its space, and for each field the index of its channel,
// the letter it carries, how its number scales from the channel, its top and the digits it shows.
type FieldSpec = {
  channel: Channel;
  letter: string;
  index: number;
  scale: number;
  max: number;
  digits: number;
  step: number;
};

const FORMAT_FIELDS: Record<
  Exclude<Format, "hex">,
  { space: "srgb" | "hsl" | "oklch"; items: FieldSpec[] }
> = {
  srgb: {
    space: "srgb",
    items: [
      { channel: "red", letter: "R", index: 0, scale: 255, max: 255, digits: 0, step: 1 },
      { channel: "green", letter: "G", index: 1, scale: 255, max: 255, digits: 0, step: 1 },
      { channel: "blue", letter: "B", index: 2, scale: 255, max: 255, digits: 0, step: 1 },
    ],
  },
  hsl: {
    space: "hsl",
    items: [
      { channel: "hue", letter: "H", index: 0, scale: 1, max: 360, digits: 0, step: 1 },
      { channel: "saturation", letter: "S", index: 1, scale: 1, max: 100, digits: 1, step: 1 },
      { channel: "lightness", letter: "L", index: 2, scale: 1, max: 100, digits: 1, step: 1 },
    ],
  },
  oklch: {
    space: "oklch",
    items: [
      { channel: "lightness", letter: "L", index: 0, scale: 100, max: 100, digits: 1, step: 1 },
      { channel: "chroma", letter: "C", index: 1, scale: 1, max: 0.5, digits: 3, step: 0.01 },
      { channel: "hue", letter: "H", index: 2, scale: 1, max: 360, digits: 0, step: 1 },
    ],
  },
};

const ALPHA_FIELD: FieldSpec = {
  channel: "alpha",
  letter: "A",
  index: -1,
  scale: 100,
  max: 100,
  digits: 0,
  step: 1,
};

const shortNumber = (value: number, digits: number) => String(Number(value.toFixed(digits)));

/** One number with its letter, in the box of the format. Enter, or leaving it, sets the color. */
function FormatField({
  spec,
  shown,
  disabled,
  onCommit,
}: {
  spec: FieldSpec;
  shown: number;
  disabled?: boolean;
  onCommit: (value: number) => void;
}) {
  const messages = useMessages();
  const [draft, setDraft] = React.useState<string | null>(null);
  const text = shortNumber(shown, spec.digits);
  const commit = (raw: string) => {
    setDraft(null);
    const next = Number(raw.trim());
    if (raw.trim() === "" || Number.isNaN(next)) return;
    const clamped = Math.min(spec.max, Math.max(0, next));
    if (shortNumber(clamped, spec.digits) !== text) onCommit(clamped);
  };
  return (
    <label className="flex min-w-0 flex-1 items-center gap-0.5 ps-1.5 pe-0.5">
      <span aria-hidden="true" className="text-xs text-muted-foreground">
        {spec.letter}
      </span>
      <input
        type="text"
        inputMode="decimal"
        dir="ltr"
        autoComplete="off"
        spellCheck={false}
        aria-label={messages.colorChannel[spec.channel]}
        disabled={disabled}
        value={draft ?? text}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={(event) => commit(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            commit(event.currentTarget.value);
          } else if (event.key === "Escape") {
            setDraft(null);
          } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            event.preventDefault();
            const step = spec.step * (event.shiftKey ? 10 : 1) * (event.key === "ArrowUp" ? 1 : -1);
            const base = Number(draft ?? text);
            commit(String(Number.isNaN(base) ? shown : base + step));
          }
        }}
        className="ok-text h-full w-full min-w-0 bg-transparent p-0 text-start text-sm ok-figures tabular-nums text-foreground outline-none focus-visible:outline-none disabled:opacity-50"
      />
    </label>
  );
}

// ---------------------------------------------------------------------------------------------
// The picker
// ---------------------------------------------------------------------------------------------

type RootProps = Omit<
  React.ComponentProps<typeof ColorPickerPrimitive>,
  "children" | "className" | "render" | "format" | "popover"
>;

type ColorPickerProps = RootProps &
  FieldLookProps & {
    /** How the value is written. Without it the picker writes hex in HSV, and the space's own syntax in the rest. */
    format?: Format;
    /** The button beside the text field that goes through hex, RGB, HSL and OKLCH, and writes the value in the one it shows. On by default; `false` keeps the format `format` gives. */
    formatSwitch?: boolean;
    /** Adds a slider for opacity, so the value can hold an alpha. */
    alpha?: boolean;
    /** Adds a number field per channel of the space. */
    channels?: boolean;
    /** Shows the text field that reads any CSS color. On by default. */
    input?: boolean;
    /** Adds the button that picks a color from the screen, where the browser can. On by default. */
    eyeDropper?: boolean;
    /** Preset colors, as any CSS colors. */
    swatches?: readonly string[];
    /** Lets a person save the color, and shows the ones they saved. Held by the picker unless `savedColors` is set. */
    saveable?: boolean;
    savedColors?: readonly string[];
    defaultSavedColors?: readonly string[];
    onSavedColorsChange?: (colors: string[]) => void;
    /** The most colors that can be saved. Past it the oldest goes. */
    maxSaved?: number;
    /** The background the color will sit on, as any CSS color. Adds a contrast readout against it. */
    contrast?: string;
    /** The name of the picker, written beside the swatch of a popover one. */
    label?: string;
    /** Opens from a swatch instead of sitting in the page. */
    popover?: boolean;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Which side of the swatch a popover one opens on, and how it lines up with it. */
    side?: "top" | "bottom" | "start" | "end";
    align?: "start" | "center" | "end";
    /** The height of the swatch of a popover picker, from the control tokens, level with an Input and
     * a Button. It is also how wide the picker is and how tall its area: `xs` and `sm` are small,
     * `default` middle, `lg` and above large. */
    size?: Size;
    className?: string;
    /** Parts of your own, to lay the picker out yourself. */
    children?: React.ReactNode;
  };

const sameColor = (first: string, second: string) => {
  const a = parseColor(first);
  const b = parseColor(second);
  return a !== null && b !== null && colorDistance(a, b) < 0.004 && a.alpha === b.alpha;
};

/**
 * Chooses a color: drag across an area and along sliders, type any CSS color, or pick a preset.
 * Give it children to lay the parts out yourself.
 */
function ColorPicker({
  value,
  defaultValue,
  onValueChange,
  space = "hsv",
  gamut = "srgb",
  format,
  formatSwitch = true,
  alpha,
  channels,
  input = true,
  eyeDropper = true,
  swatches,
  saveable,
  savedColors,
  defaultSavedColors,
  onSavedColorsChange,
  maxSaved = 7,
  contrast,
  label,
  popover,
  open,
  defaultOpen,
  onOpenChange,
  side = "bottom",
  align = "start",
  size = "default",
  variant: ownVariant,
  focusRing: ownRing,
  focusLine = false,
  controller,
  disabled,
  readOnly,
  className,
  children,
  "aria-label": ariaLabel,
  ...props
}: ColorPickerProps) {
  const messages = useMessages();
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const step = fieldStep(size);
  const name = ariaLabel ?? label ?? messages.colorPicker;
  const [own] = React.useState(() => createColorPickerController());
  const picker = controller ?? own;

  // The value as the parts hold it, for what is drawn outside them: the trigger, the contrast, the
  // spoken value. A controlled picker reads it from its prop.
  const [live, setLive] = React.useState(value ?? defaultValue ?? "#000000");
  const current = value ?? live;
  const [written, setWritten] = React.useState<Format>(
    format ?? (space === "hsv" ? "hex" : (space as Format)),
  );
  const resolved = formatSwitch ? written : format;

  const [saved, setSaved] = React.useState<readonly string[]>(defaultSavedColors ?? []);
  const colors = savedColors ?? saved;
  const keep = (next: string[]) => {
    setSaved(next);
    onSavedColorsChange?.(next);
  };
  const isSaved = colors.some((color) => sameColor(color, current));
  const toggleSaved = () => {
    if (isSaved) return keep(colors.filter((color) => !sameColor(color, current)));
    const parsed = parseColor(current);
    if (!parsed) return;
    keep([...colors, formatColor(parsed, "hex")].slice(-maxSaved));
  };

  // The format button rewrites the value: the picker is held here while it is on, so the new text
  // reaches the field, and `onValueChange` hears it as an imperative change.
  const switchFormat = () => {
    const next = FORMATS[(FORMATS.indexOf(written) + 1) % FORMATS.length]!;
    setWritten(next);
    const parsed = parseColor(current);
    if (!parsed) return;
    const text = formatColor(parsed, next);
    setLive(text);
    onValueChange?.(text, {
      reason: "imperative",
      source: "programmatic",
      cancel: () => {},
      canceled: false,
      color: convertColor(parsed, space),
    } as Parameters<NonNullable<RootProps["onValueChange"]>>[1]);
  };

  // The number fields of RGB, HSL and OKLCH read the color in that space and write it back in it.
  const fieldValue = (spec: FieldSpec, format: Exclude<Format, "hex">) => {
    const parsed = parseColor(current);
    if (!parsed) return 0;
    if (spec.channel === "alpha") return parsed.alpha * spec.scale;
    return (convertColor(parsed, FORMAT_FIELDS[format].space).coords[spec.index] ?? 0) * spec.scale;
  };
  const commitField = (spec: FieldSpec, format: Exclude<Format, "hex">, next: number) => {
    const parsed = parseColor(current);
    if (!parsed || readOnly) return;
    const own = convertColor(parsed, FORMAT_FIELDS[format].space);
    const coords = [...own.coords] as typeof own.coords;
    let opacity = own.alpha;
    if (spec.channel === "alpha") opacity = next / spec.scale;
    else coords[spec.index] = next / spec.scale;
    picker.setValue(formatColor({ ...own, coords, alpha: opacity }, format));
  };

  // The height of the trigger, read when it opens: the popup is pulled up over it by that much.
  const trigger = React.useRef<HTMLButtonElement>(null);
  const [head, setHead] = React.useState(40);
  // While it is open the swatch keeps the width it had: its text changes as the color is dragged,
  // and a swatch that is centred or end-aligned would move, and the popup anchored to it with it.
  const [held, setHeld] = React.useState<number | null>(null);

  const context = React.useMemo(() => ({ space, gamut, current }), [space, gamut, current]);
  const background = contrast ? parseColor(contrast) : null;
  const foreground = parseColor(current);

  const shown = current.startsWith("#") ? current.toUpperCase() : current;

  const panel = (
    <div className={popover ? POPUP_PANEL : PANEL}>
      {popover ? (
        // The popup opens over its swatch, so this row is the swatch again: the color and its name
        // on the start side, the eye dropper and the button that is done at the end. Its sides have the
        // room the rest of the panel has, so the swatch lines up with the area below it.
        <div
          className={cn("flex items-center px-(--ok-space-inset-sm)", controlSize(step).gap)}
          style={{ minHeight: Math.max(head, 48) }}
        >
          <Readout step={step} label={label} shown={shown} />
          <span className="flex items-center gap-1">
            {eyeDropper ? <ColorPickerEyeDropper className={HEAD_BUTTON} /> : null}
            <PopoverClose
              aria-label={messages.colorDone}
              className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), HEAD_BUTTON)}
            >
              <Icon icon={CheckIcon} />
            </PopoverClose>
          </span>
        </div>
      ) : null}
      <div className={cn("flex flex-col gap-3", popover && "p-3")}>
        <ColorPickerArea />
        <div className="flex items-center gap-3">
          {/* The header of a popup already shows the color, so it is not drawn twice. */}
          {popover ? null : <ColorPickerSwatch />}
          {/* A thumb is centred on its end of the track, so the tracks keep half a thumb at each side. */}
          <div className="flex min-w-0 flex-1 flex-col gap-3 px-2.5">
            <ColorPickerSlider channel="hue" />
            {alpha ? <ColorPickerSlider channel="alpha" /> : null}
          </div>
          {eyeDropper && !popover ? <ColorPickerEyeDropper /> : null}
        </div>
        {input ? (
          <div
            data-variant={variant}
            className={cn(
              inputGroupVariants({ size: "default", fullWidth: true }),
              GROUP_VARIANT[variant],
              fieldFocus("within", variant, { focusRing, focusLine }),
              "flex-nowrap overflow-hidden",
            )}
          >
            {formatSwitch ? (
              <button
                type="button"
                aria-label={messages.colorFormat(FORMAT_NAME[written])}
                disabled={disabled}
                onClick={switchFormat}
                className="ok-press ok-focus-ring ok-hover ok-text grid h-full w-14 shrink-0 cursor-pointer place-items-center self-stretch rounded-none border-0 border-e border-(--ok-edge) bg-transparent px-2 text-xs font-medium text-foreground disabled:pointer-events-none disabled:opacity-50"
              >
                <FormatName name={FORMAT_NAME[written]} />
              </button>
            ) : null}
            {written === "hex" ? (
              <ColorPickerInputPrimitive
                aria-label={messages.colorInput}
                dir="ltr"
                spellCheck={false}
                autoComplete="off"
                maxLength={9}
                className={cn(
                  BARE_CONTROL,
                  "ok-text h-full px-2.5 text-base uppercase rtl:text-end md:text-sm",
                )}
              />
            ) : (
              <div className="flex h-full min-w-0 flex-1 items-center divide-x divide-(--ok-edge)/40">
                {[...FORMAT_FIELDS[written].items, ...(alpha ? [ALPHA_FIELD] : [])].map((spec) => (
                  <FormatField
                    key={spec.channel}
                    spec={spec}
                    shown={fieldValue(spec, written)}
                    disabled={disabled || readOnly}
                    onCommit={(next) => commitField(spec, written, next)}
                  />
                ))}
              </div>
            )}
          </div>
        ) : null}
        {channels ? (
          <div className={cn("grid gap-2", alpha ? "grid-cols-4" : "grid-cols-3")}>
            {[...SPACES[space].channels, ...(alpha ? (["alpha"] as const) : [])].map((channel) => (
              <div key={channel} className="flex flex-col items-center gap-1">
                <ColorPickerChannelInput
                  channel={channel}
                  variant={variant}
                  focusRing={focusRing}
                  focusLine={focusLine}
                />
                <span aria-hidden="true" className="text-xs text-muted-foreground">
                  {messages.colorChannel[channel]}
                </span>
              </div>
            ))}
          </div>
        ) : null}
        {background && foreground ? (
          <Contrast
            foreground={foreground}
            background={background}
            source={contrast!}
            current={current}
          />
        ) : null}
        {swatches && swatches.length > 0 ? (
          <ColorPickerSwatches
            aria-label={messages.colorPresets}
            className="border-t border-border/70 pt-3"
          >
            {swatches.map((swatch) => (
              <ColorPickerSwatchItem key={swatch} value={swatch} aria-label={swatch} />
            ))}
          </ColorPickerSwatches>
        ) : null}
        {saveable || savedColors || defaultSavedColors ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={isSaved ? messages.colorUnsave : messages.colorSave}
              disabled={disabled}
              onClick={toggleSaved}
              className={cn(
                buttonVariants({ variant: "secondary", size: "icon-sm" }),
                "shrink-0 border-dashed",
              )}
            >
              <Icon icon={isSaved ? CloseIcon : AddIcon} />
            </button>
            <ColorPickerSwatches
              aria-label={messages.colorSaved}
              className="min-w-0 flex-1"
              onKeyDown={(event) => {
                if (event.key !== "Delete" && event.key !== "Backspace") return;
                const item = (event.target as HTMLElement).closest<HTMLElement>(
                  "[data-saved-color]",
                );
                const color = item?.dataset.savedColor;
                if (!color) return;
                event.preventDefault();
                keep(colors.filter((entry) => entry !== color));
              }}
            >
              {colors.map((color) => (
                <ColorPickerSwatchItem
                  key={color}
                  value={color}
                  aria-label={color}
                  data-saved-color={color}
                />
              ))}
            </ColorPickerSwatches>
          </div>
        ) : null}
      </div>
    </div>
  );

  const body = children ?? panel;

  const root = (
    <ColorPickerPrimitive
      value={value ?? (formatSwitch ? live : undefined)}
      defaultValue={defaultValue}
      space={space}
      gamut={gamut}
      format={resolved}
      controller={picker}
      disabled={disabled}
      readOnly={readOnly}
      aria-label={name}
      onValueChange={(next, details) => {
        onValueChange?.(next, details);
        if (!details.canceled) setLive(next);
      }}
      className={cn(
        SIZE[size],
        popover ? "inline-flex w-fit max-w-full" : "block w-fit max-w-full",
        className,
      )}
      {...props}
    >
      {popover && !children ? (
        <Popover
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={(next) => {
            if (next && trigger.current) {
              setHead(trigger.current.offsetHeight - 2);
              setHeld(trigger.current.offsetWidth);
            } else {
              setHeld(null);
            }
            onOpenChange?.(next);
          }}
          presentation="auto"
        >
          <PopoverTrigger
            ref={trigger}
            style={held === null ? undefined : { width: held }}
            disabled={disabled}
            // The swatch shows the value, so the name holds it too.
            aria-label={`${name}, ${shown}`}
            className={cn(
              TRIGGER,
              FIELD_BOX[variant],
              TRIGGER_MIN[step],
              controlSize(step).gap,
              "py-(--ok-chip-room)",
              // A bare trigger has no side padding; a soft one starts with the room a chip has.
              variant === "soft" && [controlSize(step).px, "ps-(--ok-chip-room)"],
              fieldFocus("self", variant, { focusRing, focusLine: true }),
            )}
          >
            <Readout step={step} label={label} shown={shown} />
          </PopoverTrigger>
          <PopoverContent
            side={side}
            align={align}
            sideOffset={side === "top" || side === "bottom" ? -(head + 2) : 8}
            collisionPadding={8}
            aria-label={name}
            className={cn(POPUP, SIZE[size])}
          >
            {panel}
          </PopoverContent>
        </Popover>
      ) : (
        body
      )}
    </ColorPickerPrimitive>
  );

  return <ColorPickerContext.Provider value={context}>{root}</ColorPickerContext.Provider>;
}

function Contrast({
  foreground,
  background,
  source,
  current,
}: {
  foreground: NonNullable<Parsed>;
  background: NonNullable<Parsed>;
  source: string;
  current: string;
}) {
  const messages = useMessages();
  // Cut, not rounded: a ratio of 4.499 is not 4.5, so it must not read as passing. The small term
  // keeps a ratio of exactly 21 from falling to 20.99 on floating point error.
  const ratio =
    Math.floor(
      contrastRatio(over(foreground, background), over(background, background)) * 100 + 1e-6,
    ) / 100;
  const earned = grade(ratio);
  const shown = ratio.toFixed(2);
  return (
    <div className="flex items-center gap-2 rounded-(--ok-radius-control) bg-(--ok-fill-1) p-1.5 text-sm">
      <span
        aria-hidden="true"
        className="grid size-6 shrink-0 place-items-center rounded-(--ok-radius-control-sm) text-xs font-semibold ring-1 ring-foreground/15 ring-inset"
        style={{ color: current, backgroundColor: source }}
      >
        Aa
      </span>
      <span className="sr-only">{messages.colorContrast(shown, messages.colorGrade[earned])}</span>
      <span aria-hidden="true" dir="ltr" className="font-medium ok-figures tabular-nums">
        {shown}:1
      </span>
      <span aria-hidden="true" className="min-w-0 truncate text-xs text-muted-foreground">
        {messages.colorContrastAgainst}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "ms-auto shrink-0 rounded-(--ok-radius-badge) px-2 py-1 text-xs font-medium",
          GRADE_TONE[earned],
        )}
      >
        {messages.colorGrade[earned]}
      </span>
    </div>
  );
}

export {
  ColorPicker,
  ColorPickerArea,
  ColorPickerChannelInput,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
  createColorPickerController,
};
export type { ColorPickerProps };
