// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  Add01Icon,
  ArrowDataTransferHorizontalIcon,
  Cancel01Icon,
  ColorPickerIcon,
} from "@hugeicons/core-free-icons";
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
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";
import * as React from "react";

import { buttonVariants } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { fieldClass } from "@/components/okui/input";
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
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
type Size = "sm" | "default" | "lg";

// The size is two tokens on the root: how wide the picker is and how tall its area. Class names are
// written out in full, since Tailwind finds classes by reading the source.
const SIZE = {
  sm: "[--ok-cp-width:14rem] [--ok-cp-area:7.5rem]",
  default: "[--ok-cp-width:18rem] [--ok-cp-area:10rem]",
  lg: "[--ok-cp-width:22rem] [--ok-cp-area:13rem]",
} as const;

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
  "relative block h-(--ok-cp-area) w-full touch-none rounded-(--ok-radius-control)",
  "[background:var(--color-area-background)] ring-1 ring-foreground/10 ring-inset",
  "data-disabled:opacity-50",
].join(" ");

const SLIDER = [
  "relative block h-3 w-full touch-none rounded-(--ok-radius-control)",
  "[background:var(--color-slider-background)] ring-1 ring-foreground/10 ring-inset",
  "data-[channel=alpha]:[background:var(--color-slider-background),repeating-conic-gradient(#d4d4d8_0%_25%,#ffffff_0%_50%)_0_0/8px_8px]",
  "data-[orientation=vertical]:h-(--ok-cp-area) data-[orientation=vertical]:w-3",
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

const SWATCH = cn(
  "block size-9 shrink-0 rounded-(--ok-radius-control) ring-1 ring-foreground/15 ring-inset",
  COLOR_FILL,
);

const SWATCH_ITEM = cn(
  "ok-press block size-6 shrink-0 cursor-pointer rounded-(--ok-radius-control) border-0 p-0 ring-1 ring-foreground/15 ring-inset",
  "transition-[outline-color] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "data-selected:[outline:2px_solid_var(--foreground)] data-selected:[outline-offset:2px]",
  "ok-focus-ring",
  "data-disabled:cursor-not-allowed data-disabled:opacity-50",
  COLOR_FILL,
);

const POPUP = [
  "group/popup ok-popup ok-text pointer-events-auto m-0 max-h-(--available-height) max-w-[calc(100vw-1rem)] overflow-auto rounded-(--ok-radius-surface) border border-(--ok-edge) bg-popover p-3 text-popover-foreground shadow-md whitespace-normal [--ok-edge:var(--border-strong,var(--border))]",
  "data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-none data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:pb-[max(0.75rem,env(safe-area-inset-bottom))] data-[presentation=sheet]:shadow-none",
].join(" ");

const PANEL =
  "flex w-(--ok-cp-width) max-w-full flex-col gap-3 group-data-[presentation=sheet]/popup:mx-auto";

type Context = {
  space: Space;
  /** The value the picker holds now, as written. */
  current: string;
};

const ColorPickerContext = React.createContext<Context>({ space: "hsv", current: "#000000" });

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
  aaa: "bg-[color-mix(in_oklab,var(--success)_15%,transparent)] text-(--success)",
  aa: "bg-[color-mix(in_oklab,var(--success)_15%,transparent)] text-(--success)",
  aaLarge: "bg-[color-mix(in_oklab,var(--warning)_18%,transparent)] text-(--warning)",
  fail: "bg-destructive/10 text-destructive",
} as const;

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
  const { space, current } = React.useContext(ColorPickerContext);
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
  return (
    <ColorPickerAreaPrimitive
      dir="ltr"
      x={across}
      y={up}
      className={cn(AREA, className)}
      {...props}
    >
      {(canvas ?? space === "oklch") ? (
        <ColorPickerAreaCanvasPrimitive className="absolute inset-0 size-full rounded-[inherit]" />
      ) : null}
      <ColorPickerAreaThumbPrimitive
        aria-label={messages.colorArea}
        // The part writes its own spoken value, in English, after the props: a render function
        // has the last word.
        render={(thumbProps) => <div {...thumbProps} aria-valuetext={spoken} />}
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
      dir="ltr"
      channel={own}
      className={cn(SLIDER, className)}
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
  /** How the field looks: an edge and a light fill, a fill with no edge, or no box. */
  variant?: FieldVariant;
  /** Whether the field draws a soft halo around its edge while it has the keyboard focus. */
  focusRing?: boolean;
};

type InputProps = Omit<React.ComponentProps<typeof ColorPickerInputPrimitive>, "className"> &
  FieldLookProps & { className?: string };

/** A text field that reads any CSS color when Enter is pressed or the field is left. */
function ColorPickerInput({
  className,
  variant: ownVariant,
  focusRing: ownRing,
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
      className={cn(fieldClass({ size: "sm", variant, focusRing, fullWidth: true }), className)}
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
        fieldClass({ size: "sm", variant, focusRing, fullWidth: true }),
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
        "data-unsupported:hidden",
        className,
      )}
      {...props}
    >
      <Icon icon={ColorPickerIcon} />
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
    /** Adds a button that goes through hex, RGB, HSL and OKLCH, and writes the value in the one it shows. */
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
    /** How wide the picker is and how tall its area. */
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
  format,
  formatSwitch,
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
  variant,
  focusRing,
  controller,
  disabled,
  className,
  children,
  "aria-label": ariaLabel,
  ...props
}: ColorPickerProps) {
  const messages = useMessages();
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

  const context = React.useMemo(() => ({ space, current }), [space, current]);
  const background = contrast ? parseColor(contrast) : null;
  const foreground = parseColor(current);

  const panel = (
    <div className={PANEL}>
      <ColorPickerArea />
      <div className="flex items-center gap-3">
        <ColorPickerSwatch />
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <ColorPickerSlider channel="hue" />
          {alpha ? <ColorPickerSlider channel="alpha" /> : null}
        </div>
        {eyeDropper ? <ColorPickerEyeDropper /> : null}
      </div>
      {input || formatSwitch ? (
        <div className="flex items-center gap-2">
          {formatSwitch ? (
            <button
              type="button"
              aria-label={messages.colorFormat(FORMAT_NAME[written])}
              disabled={disabled}
              onClick={switchFormat}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "w-20 shrink-0 gap-1 tabular-nums",
              )}
            >
              {FORMAT_NAME[written]}
              <Icon icon={ArrowDataTransferHorizontalIcon} />
            </button>
          ) : null}
          {input ? <ColorPickerInput variant={variant} focusRing={focusRing} /> : null}
        </div>
      ) : null}
      {channels ? (
        <div className={cn("grid gap-2", alpha ? "grid-cols-4" : "grid-cols-3")}>
          {[...SPACES[space].channels, ...(alpha ? (["alpha"] as const) : [])].map((channel) => (
            <div key={channel} className="flex flex-col items-center gap-1">
              <ColorPickerChannelInput channel={channel} variant={variant} focusRing={focusRing} />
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
        <ColorPickerSwatches aria-label={messages.colorPresets}>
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
              buttonVariants({ variant: "outline", size: "icon-sm" }),
              "shrink-0 border-dashed",
            )}
          >
            <Icon icon={isSaved ? Cancel01Icon : Add01Icon} />
          </button>
          <ColorPickerSwatches
            aria-label={messages.colorSaved}
            className="min-w-0 flex-1"
            onKeyDown={(event) => {
              if (event.key !== "Delete" && event.key !== "Backspace") return;
              const item = (event.target as HTMLElement).closest<HTMLElement>("[data-saved-color]");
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
  );

  const body = children ?? panel;

  const root = (
    <ColorPickerPrimitive
      value={value ?? (formatSwitch ? live : undefined)}
      defaultValue={defaultValue}
      space={space}
      format={resolved}
      controller={picker}
      disabled={disabled}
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
          onOpenChange={onOpenChange}
          presentation="auto"
        >
          <PopoverTrigger
            disabled={disabled}
            aria-label={name}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-auto min-h-(--ok-control-md) max-w-full justify-start gap-2 py-1 ps-1.5 pe-3 text-start",
            )}
          >
            <ColorPickerSwatch className="size-6" />
            <span className="flex min-w-0 flex-col leading-tight">
              {label ? (
                <span className="truncate text-xs text-muted-foreground">{label}</span>
              ) : null}
              <span dir="ltr" className="truncate text-start text-xs font-medium">
                {current.startsWith("#") ? current.toUpperCase() : current}
              </span>
            </span>
          </PopoverTrigger>
          <PopoverContent
            side={side}
            align={align}
            sideOffset={8}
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
    <div className="flex items-center gap-2 text-sm">
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-(--ok-radius-control) text-sm font-semibold ring-1 ring-foreground/15 ring-inset"
        style={{ color: current, backgroundColor: source }}
      >
        Aa
      </span>
      <span className="sr-only">{messages.colorContrast(shown, messages.colorGrade[earned])}</span>
      <span aria-hidden="true" dir="ltr" className="font-medium tabular-nums">
        {shown}:1
      </span>
      <span aria-hidden="true" className="min-w-0 truncate text-xs text-muted-foreground">
        {messages.colorContrastAgainst}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "ms-auto shrink-0 rounded-(--ok-radius-control-sm) px-1.5 py-0.5 text-xs font-medium",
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
