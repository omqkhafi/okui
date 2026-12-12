// SPDX-License-Identifier: Apache-2.0
"use client";

// Everything about one icon: it large on its 24 by 24 grid, what it is, the size to take it in,
// the ways to take it (the registry item, the code) and its files. The same content sits beside the
// grid on a wide screen and in a sheet on a narrow one.
import { memo, useState, type ElementType } from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/okui/menu";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { DownloadIcon } from "@/lib/okui/icons/download";

import { fill } from "../../_lib/colors-page";
import { iconItemName } from "../../_lib/icon-items";
import {
  DEFAULT_EXPORT_SIZE,
  EXPORT_SIZES,
  iconData,
  reactCode,
  svgCode,
  svgFileName,
  type Drawn,
  type SetIcon,
} from "../../_lib/icons-view";
import { PACKAGE_MANAGERS } from "../../_lib/package-managers";
import { installToken } from "../../_lib/site";
import { CopyButton } from "../copy-button";
import { Tabs } from "../tabs";
import type { IconsMessages } from "./icons-toolbar";
import { iconVars } from "./icons-vars";

const COMMON_SIZES = [16, 24, 32, 48] as const;
/** The corner of the template's shapes in each shape of the set. */
const KEYLINE_RADIUS = { rounded: 3.5, standard: 1.5, sharp: 0 } as const;

/**
 * The keyline grid: the diagonals, the circle large bodies are sized by and its half, and the
 * square, the tall and the wide rectangle, in the sizes the set draws them at.
 */
function Keylines({ radius }: { radius: number }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icons-keylines">
      <path d="M0 0L24 24M24 0L0 24" />
      <circle cx="12" cy="12" r="9.25" />
      <circle cx="12" cy="12" r="4.625" />
      <rect x="3.5" y="3.5" width="17" height="17" rx={radius} />
      <rect x="4.75" y="2.75" width="14.5" height="18.5" rx={radius} />
      <rect x="2.75" y="4.75" width="18.5" height="14.5" rx={radius} />
    </svg>
  );
}

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** The SVG drawn onto a canvas of `size` pixels. Without a color its `currentColor` is black. */
async function toPng(svg: string, size: number): Promise<Blob> {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  canvas.getContext("2d")!.drawImage(image, 0, 0, size, size);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("no image"))), "image/png"),
  );
}

export const IconDetails = memo(function IconDetails({
  name,
  icon,
  view,
  category,
  m,
  title: Title = "h2",
}: {
  name: string;
  icon: SetIcon;
  view: Drawn;
  /** The name of the icon's category, in the language of the page. */
  category: string;
  m: IconsMessages;
  /** What the name of the icon is written in: a heading, or the title of the sheet. */
  title?: ElementType;
}) {
  const [size, setSize] = useState<number>(DEFAULT_EXPORT_SIZE);
  const [manager, setManager] = useState<string>(PACKAGE_MANAGERS[0].name);
  const [failed, setFailed] = useState(false);
  const data = iconData(name, icon);
  // The style holds the size where the control around the drawing would set one of its own.
  const draw = (pixels: number) => (
    <Icon
      icon={data}
      family={view.family}
      variant={view.variant}
      size={pixels}
      className="icons-drawing"
      style={{ inlineSize: pixels, blockSize: pixels }}
    />
  );
  const run = PACKAGE_MANAGERS.find((entry) => entry.name === manager) ?? PACKAGE_MANAGERS[0];
  const command = `${run.run} add ${installToken(iconItemName(name))}`;
  const react = reactCode(name, view, size);
  const svg = svgCode(name, icon, view, size);

  async function download(kind: "svg" | "png", pixels: number) {
    setFailed(false);
    try {
      const file = svgCode(name, icon, view, pixels);
      const blob =
        kind === "png" ? await toPng(file, pixels) : new Blob([file], { type: "image/svg+xml" });
      save(blob, svgFileName(name, view, kind));
    } catch {
      setFailed(true);
    }
  }

  const code = (text: string) => (
    <pre dir="ltr" tabIndex={0} className="icons-code ok-focus-ring">
      <code>{text}</code>
    </pre>
  );

  return (
    <div className="icons-details" style={iconVars(view)}>
      <div className="icons-stage">
        {/* The icon over the unit grid and the keylines. */}
        <div role="img" aria-label={fill(m.preview, { name })} className="icons-blueprint">
          <Keylines radius={KEYLINE_RADIUS[view.family]} />
          <Icon icon={data} family={view.family} variant={view.variant} className="icons-drawing" />
        </div>
        <span className="icons-badge" data-at="grid">
          <bdi dir="ltr">24 × 24</bdi>
        </span>
        <span className="icons-badge" data-at="look">
          {m.styles[view.variant]} · {m.shapes[view.family]}
        </span>
        {icon.rtl === "mirror" ? (
          <span className="icons-badge" data-at="mirror">
            {m.mirrors}
          </span>
        ) : null}
      </div>

      <div className="icons-details-head">
        <div>
          <Title className="icons-details-name" dir="ltr">
            {name}
          </Title>
          <p>{category}</p>
        </div>
        <CopyButton
          text={name}
          label={m.copyName}
          done={m.copied}
          failed={m.copyFailed}
          className="size-8! min-h-8!"
        />
      </div>

      {/* The sizes are both the preview and the choice the code and the SVG file take. */}
      <Segmented
        fullWidth
        aria-label={m.exportSize}
        value={String(size)}
        onValueChange={(next) => next && setSize(Number(next))}
        className="icons-size-picker"
      >
        {COMMON_SIZES.map((pixels) => (
          <SegmentedItem
            key={pixels}
            value={String(pixels)}
            aria-label={`${pixels} px`}
            className="h-auto! flex-col justify-end gap-1.5 px-0 py-2"
          >
            {draw(pixels)}
            <span className="icons-size">{pixels}</span>
          </SegmentedItem>
        ))}
      </Segmented>

      <Tabs
        label={m.code}
        variant="pill"
        className="icons-tabs"
        items={[
          {
            id: "install",
            label: m.install,
            panel: (
              <>
                <Segmented
                  size="sm"
                  fullWidth
                  aria-label={m.packageManager}
                  value={manager}
                  onValueChange={(next) => next && setManager(next)}
                  options={PACKAGE_MANAGERS.map((entry) => ({
                    value: entry.name,
                    label: entry.name,
                  }))}
                />
                {code(command)}
              </>
            ),
          },
          { id: "react", label: m.react, panel: code(react) },
          { id: "svg", label: m.svg, panel: code(svg.trimEnd()) },
        ]}
        trailing={(active) => (
          <CopyButton
            key={active}
            text={active === "install" ? command : active === "svg" ? svg : react}
            label={
              active === "install" ? m.copyCommand : active === "svg" ? m.copySvg : m.copyReact
            }
            done={m.copied}
            failed={m.copyFailed}
            className="ms-auto size-8! min-h-8!"
          />
        )}
      />

      <div className="icons-export">
        <Button size="sm" onClick={() => void download("svg", size)}>
          <Icon icon={DownloadIcon} />
          {m.downloadSvg}
        </Button>
        <Menu onAction={(value) => void download("png", Number(value))}>
          <MenuTrigger render={<Button variant="outline" size="sm" />}>
            {m.downloadPng}
            <Icon icon={ChevronDownIcon} />
          </MenuTrigger>
          <MenuContent>
            {EXPORT_SIZES.map((pixels) => (
              <MenuItem key={pixels} value={String(pixels)}>
                {pixels} px
              </MenuItem>
            ))}
          </MenuContent>
        </Menu>
        {failed ? <p role="alert">{m.downloadFailed}</p> : null}
      </div>
    </div>
  );
});
