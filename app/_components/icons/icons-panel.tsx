// SPDX-License-Identifier: Apache-2.0
"use client";

// Everything about one icon: how it looks large and small, what it is, and the ways to take it (a
// file, the registry item, the code). The same content sits beside the grid on a wide screen and in
// a sheet on a narrow one.
import { memo, useState, type ElementType } from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/okui/menu";
import { Segmented } from "@/components/okui/segmented";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";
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
  const draw = (pixels: number) => (
    <Icon
      icon={data}
      family={view.family}
      variant={view.variant}
      size={pixels}
      className="icons-drawing"
    />
  );
  const run = PACKAGE_MANAGERS.find((entry) => entry.name === manager) ?? PACKAGE_MANAGERS[0];
  const command = `${run.run} add ${installToken(iconItemName(name))}`;
  const react = reactCode(name, view, size);
  const svg = svgCode(name, icon, view, size);
  const sizes = EXPORT_SIZES.map((value) => ({ value: String(value), label: `${value} px` }));

  async function download(kind: string) {
    setFailed(false);
    try {
      const blob =
        kind === "png" ? await toPng(svg, size) : new Blob([svg], { type: "image/svg+xml" });
      save(blob, svgFileName(name, view, kind === "png" ? "png" : "svg"));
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
      <div className="icons-details-head">
        <span className="icons-thumb">{draw(24)}</span>
        <div>
          <Title className="icons-details-name" dir="ltr">
            {name}
          </Title>
          <p>
            {m.styles[view.variant]} · {category}
          </p>
        </div>
      </div>

      <div role="img" aria-label={fill(m.preview, { name })} className="icons-stage">
        {draw(128)}
      </div>

      <ul className="icons-sizes" aria-label={m.sizes}>
        {COMMON_SIZES.map((pixels) => (
          <li key={pixels}>
            {draw(pixels)}
            <span>{pixels}</span>
          </li>
        ))}
      </ul>

      <dl className="icons-facts">
        <div>
          <dt>{m.license}</dt>
          <dd dir="ltr">Apache-2.0</dd>
        </div>
        <div>
          <dt>{m.grid}</dt>
          <dd dir="ltr">24 × 24</dd>
        </div>
        <div>
          <dt>{m.shape}</dt>
          <dd>{m.shapes[view.family]}</dd>
        </div>
        <div>
          <dt>{m.color}</dt>
          <dd>{view.color ? <bdi dir="ltr">{view.color}</bdi> : m.textColor}</dd>
        </div>
        <div>
          <dt>{m.direction}</dt>
          <dd>{icon.rtl === "mirror" ? m.mirrors : m.fixed}</dd>
        </div>
      </dl>

      <div className="icons-export">
        <div className="icons-export-size">
          <Select
            size="sm"
            fullWidth
            items={sizes}
            value={String(size)}
            onValueChange={(value) => value && setSize(Number(value))}
          >
            <SelectTrigger aria-label={m.exportSize} />
            <SelectContent />
          </Select>
        </div>
        <Menu onAction={(value) => void download(String(value))}>
          <MenuTrigger render={<Button variant="outline" size="sm" />}>
            <Icon icon={DownloadIcon} />
            {m.download}
            <Icon icon={ChevronDownIcon} />
          </MenuTrigger>
          <MenuContent>
            <MenuItem value="svg">{m.downloadSvg}</MenuItem>
            <MenuItem value="png">{m.downloadPng}</MenuItem>
          </MenuContent>
        </Menu>
        {failed ? <p role="alert">{m.downloadFailed}</p> : null}
      </div>

      <div>
        <div className="icons-section-head">
          <h3>{m.install}</h3>
          <Segmented
            size="sm"
            aria-label={m.packageManager}
            value={manager}
            onValueChange={(next) => next && setManager(next)}
            options={PACKAGE_MANAGERS.map((entry) => ({ value: entry.name, label: entry.name }))}
          />
        </div>
        <div className="icons-command">
          {code(command)}
          <CopyButton
            text={command}
            label={m.copyCommand}
            done={m.copied}
            failed={m.copyFailed}
            className="size-8! min-h-8!"
          />
        </div>
      </div>

      <Tabs
        label={m.code}
        variant="pill"
        className="icons-tabs"
        items={[
          { id: "react", label: m.react, panel: code(react) },
          { id: "svg", label: m.svg, panel: code(svg.trimEnd()) },
        ]}
        trailing={(active) => (
          <CopyButton
            key={active}
            text={active === "svg" ? svg : react}
            label={active === "svg" ? m.copySvg : m.copyReact}
            done={m.copied}
            failed={m.copyFailed}
            className="ms-auto size-8! min-h-8!"
          />
        )}
      />
    </div>
  );
});
