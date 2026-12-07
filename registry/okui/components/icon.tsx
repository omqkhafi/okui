// SPDX-License-Identifier: Apache-2.0
import {
  ArrowLeft01Icon,
  ArrowLeft02Icon,
  ArrowLeft03Icon,
  ArrowLeft04Icon,
  ArrowLeft05Icon,
  ArrowLeftBigIcon,
  ArrowLeftDoubleIcon,
  ArrowLeftFromLineIcon,
  ArrowLeftToLineIcon,
  ArrowRight01Icon,
  ArrowRight02Icon,
  ArrowRight03Icon,
  ArrowRight04Icon,
  ArrowRight05Icon,
  ArrowRightBigIcon,
  ArrowRightDoubleIcon,
  ArrowRightFromLineIcon,
  ArrowRightToLineIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  Redo02Icon,
  Redo03Icon,
  RedoDotIcon,
  RedoIcon,
  ReplyAllIcon,
  ReplyIcon,
  SendHorizontalIcon,
  SendIcon,
  Sent02Icon,
  SentIcon,
  Undo02Icon,
  Undo03Icon,
  UndoDotIcon,
  UndoIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type HugeiconsIconProps, type IconSvgElement } from "@hugeicons/react";
import type { CSSProperties } from "react";

// Directional icons only. Checks, search, clocks and media controls never mirror.
const DIRECTIONAL: ReadonlySet<IconSvgElement> = new Set<IconSvgElement>([
  ArrowLeft01Icon,
  ArrowLeft02Icon,
  ArrowLeft03Icon,
  ArrowLeft04Icon,
  ArrowLeft05Icon,
  ArrowLeftBigIcon,
  ArrowLeftDoubleIcon,
  ArrowLeftFromLineIcon,
  ArrowLeftToLineIcon,
  ArrowRight01Icon,
  ArrowRight02Icon,
  ArrowRight03Icon,
  ArrowRight04Icon,
  ArrowRight05Icon,
  ArrowRightBigIcon,
  ArrowRightDoubleIcon,
  ArrowRightFromLineIcon,
  ArrowRightToLineIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  UndoIcon,
  Undo02Icon,
  Undo03Icon,
  UndoDotIcon,
  RedoIcon,
  Redo02Icon,
  Redo03Icon,
  RedoDotIcon,
  SendIcon,
  SendHorizontalIcon,
  SentIcon,
  Sent02Icon,
  ReplyIcon,
  ReplyAllIcon,
]);

export function isDirectionalIcon(icon: IconSvgElement): boolean {
  return DIRECTIONAL.has(icon);
}

export type IconProps = Omit<
  HugeiconsIconProps,
  "altIcon" | "strokeWidth" | "absoluteStrokeWidth"
> & {
  strokeWidth?: number;
  flip?: "auto" | "never";
};

export function Icon({
  icon,
  size = 20,
  strokeWidth,
  flip = "auto",
  style,
  "aria-label": ariaLabel,
  ...props
}: IconProps) {
  const labelled = Boolean(ariaLabel);
  return (
    <HugeiconsIcon
      icon={icon}
      size={size}
      style={
        strokeWidth === undefined
          ? style
          : ({ ...style, "--ok-icon-stroke": strokeWidth } as CSSProperties)
      }
      data-ok-icon=""
      data-ok-mirror={flip === "auto" && isDirectionalIcon(icon) ? "true" : undefined}
      role={labelled ? "img" : undefined}
      aria-label={ariaLabel}
      aria-hidden={labelled ? undefined : true}
      focusable="false"
      {...props}
    />
  );
}
