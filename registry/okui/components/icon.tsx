// SPDX-License-Identifier: Apache-2.0
import {
  cloneElement,
  isValidElement,
  useId,
  type CSSProperties,
  type ReactElement,
  type SVGProps,
} from "react";

import {
  DEFAULT_STROKE,
  formatNumber,
  iconLines,
  renderIcon,
  type IconData,
  type IconFamily,
  type IconPaint,
  type IconVariant,
} from "@/lib/okui/icon-render";

export type { IconData, IconFamily, IconVariant };

type SharedProps = Omit<
  SVGProps<SVGSVGElement>,
  "children" | "color" | "strokeWidth" | "dangerouslySetInnerHTML"
> & {
  /** Width and height. */
  size?: number | string;
  color?: string;
  /** For this icon only. Without it the token `--ok-icon-stroke` applies. */
  strokeWidth?: number;
  /** `auto` mirrors an icon that points along the reading direction. `always` mirrors any icon. */
  flip?: "auto" | "always" | "never";
};

export type OkuiIconProps = SharedProps & {
  /** The data of an OKUI icon, from `lib/okui/icons/`. */
  icon: IconData;
  /** Without it the nearest `data-ok-shape` decides: sharp under `sharp`, rounded otherwise. */
  family?: IconFamily;
  variant?: IconVariant;
  /** Replaces the secondary tone of the variants that have one. */
  secondaryColor?: string;
  /** The stroke stays `strokeWidth` screen pixels whatever the `size`. */
  absoluteStrokeWidth?: boolean;
  children?: never;
};

export type ElementIconProps = SharedProps & {
  /** An element of your own that renders an svg: another icon library's, or an inline one. */
  children: ReactElement;
  icon?: never;
  family?: never;
  variant?: never;
  secondaryColor?: never;
  absoluteStrokeWidth?: never;
};

export type IconProps = OkuiIconProps | ElementIconProps;

/** What a component takes as an `icon` prop: OKUI icon data, or an element of your own. */
export type IconSource = IconData | ReactElement;

const isIconData = (source: IconSource): source is IconData => "families" in source;

// The custom properties every width and tone in the markup reads, so the tokens alone change them.
const stroke = (factor: number, extra = 0) =>
  `calc(var(--ok-icon-stroke,${DEFAULT_STROKE}) * ${formatNumber(factor)}px${extra ? ` + ${extra}px` : ""})`;

const paint = (scale: number): IconPaint => ({
  width: (factor, extra) => ({ style: `stroke-width:${stroke(factor * scale, extra)}` }),
  tone: (opacity) => ({
    style: `color:var(--ok-icon-secondary,currentColor);opacity:var(--ok-icon-secondary-opacity,${opacity})`,
  }),
});

// A family group is shown or hidden by a property the shape presets set and children inherit, so the
// nearest `data-ok-shape` wins, in server HTML as well.
const SHAPED = [
  ["rounded", "display:var(--ok-icon-rounded,inline)"],
  ["sharp", "display:var(--ok-icon-sharp,none)"],
] as const;

type Frame = SharedProps & { element?: boolean; mirrored: boolean };

// Everything the two forms share: the box, the name and the mirroring.
function frame({
  size = 20,
  strokeWidth,
  flip: _flip,
  style,
  mirrored,
  element,
  "aria-label": ariaLabel,
  ...props
}: Frame) {
  const labelled = Boolean(ariaLabel);
  return {
    size,
    style: {
      ...style,
      ...(strokeWidth === undefined ? null : { "--ok-icon-stroke": strokeWidth }),
    } as CSSProperties,
    props: {
      width: size,
      height: size,
      "data-ok-icon": "",
      "data-ok-element": element ? "" : undefined,
      "data-ok-mirror": mirrored ? "true" : undefined,
      role: labelled ? "img" : undefined,
      "aria-label": ariaLabel,
      "aria-hidden": labelled ? undefined : true,
      focusable: "false" as const,
      ...props,
    },
  };
}

function OkuiIcon({
  icon,
  family,
  variant = "stroke",
  secondaryColor,
  absoluteStrokeWidth,
  ...shared
}: OkuiIconProps) {
  const id = `ok${useId().replace(/[^\w-]/g, "")}`;
  const { flip = "auto", strokeWidth } = shared;
  const { size, style, props } = frame({
    ...shared,
    mirrored: flip === "always" || (flip === "auto" && icon.rtl === "mirror"),
  });
  const pixels = Number(size);
  const scale = absoluteStrokeWidth && pixels > 0 ? 24 / pixels : 1;
  // The cut around a badge follows a stroke given as a prop; under the token alone it stays.
  const options = {
    strokeWidth: strokeWidth === undefined ? DEFAULT_STROKE : strokeWidth * scale,
    paint: paint(scale),
  };
  const html = family
    ? renderIcon(icon, family, variant, { ...options, id })
    : SHAPED.map(([name, display]) => {
        const { linecap, linejoin, miterlimit } = iconLines(icon, name);
        const miter = miterlimit ? ` stroke-miterlimit="${miterlimit}"` : "";
        const inner = renderIcon(icon, name, variant, { ...options, id: `${id}-${name[0]}` });
        return `<g stroke-linecap="${linecap}" stroke-linejoin="${linejoin}"${miter} style="${display}">${inner}</g>`;
      }).join("");
  const lines = family && iconLines(icon, family);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={DEFAULT_STROKE}
      strokeLinecap={lines?.linecap}
      strokeLinejoin={lines?.linejoin}
      strokeMiterlimit={lines?.miterlimit}
      style={{
        ...style,
        ...(scale === 1 ? null : { strokeWidth: stroke(scale) }),
        ...(secondaryColor === undefined
          ? null
          : ({
              "--ok-icon-secondary": secondaryColor,
              "--ok-icon-secondary-opacity": 1,
            } as CSSProperties)),
      }}
      {...props}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

// The user's element sits in an svg of ours, which takes the classes, the name and the size a
// component gives an icon. Foundation stretches the element over it and hands it the stroke, so an
// element that drops the props it is given is still drawn right. A fill-based drawing gets no stroke.
function ElementIcon({ children, ...shared }: ElementIconProps) {
  const { style, props } = frame({ ...shared, element: true, mirrored: shared.flip === "always" });
  return (
    <svg fill="currentColor" style={style} {...props}>
      {isValidElement<SVGProps<SVGSVGElement>>(children)
        ? cloneElement(children, { width: "100%", height: "100%" })
        : children}
    </svg>
  );
}

export function Icon(props: IconProps) {
  return props.icon === undefined ? <ElementIcon {...props} /> : <OkuiIcon {...props} />;
}

/** Draws a component's `icon` prop, whichever kind it was given. */
export function SourceIcon({ source, ...props }: SharedProps & { source: IconSource }) {
  if (isIconData(source)) return <Icon {...props} icon={source} />;
  return <Icon {...props}>{source}</Icon>;
}
