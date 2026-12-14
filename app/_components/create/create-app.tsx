// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Segmented } from "@/components/okui/segmented";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";
import { FieldLookProvider } from "@/hooks/okui/use-field-look";
import { MessagesProvider } from "@/hooks/okui/use-messages";
import { AlignLeftIcon } from "@/lib/okui/icons/align-left";
import { AlignRightIcon } from "@/lib/okui/icons/align-right";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { LinkIcon } from "@/lib/okui/icons/link";
import { MonitorIcon } from "@/lib/okui/icons/monitor";
import { MoonIcon } from "@/lib/okui/icons/moon";
import { PaletteIcon } from "@/lib/okui/icons/palette";
import { RefreshIcon } from "@/lib/okui/icons/refresh";
import { ShuffleIcon } from "@/lib/okui/icons/shuffle";
import { SmartphoneIcon } from "@/lib/okui/icons/smartphone";
import { SunIcon } from "@/lib/okui/icons/sun";
import { TabletIcon } from "@/lib/okui/icons/tablet";

import {
  DEVICES,
  SCENES,
  initCommand,
  type CreateLook,
  type Device,
  type Scene,
} from "../../_lib/create-state";
import { localePath, otherLocale, type Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { DEFAULT_RADIUS, RADIUS_REM, depthOf, hasCustomColors } from "../../_lib/preview-settings";
import { usePreviewThemeCss } from "../../_lib/preview-theme";
import { SITE_URL } from "../../_lib/site";
import { usePageTheme } from "../../_lib/use-theme";
import { DockedBar } from "../layout/docked-bar";
import { CreateBar, CreatePanel } from "./create-controls";
import { CreateScene } from "./create-scene";
import { FrameSkeleton } from "./create-skeleton";
import { useCreateView } from "./use-create-view";

const MANAGERS = [
  { name: "bun", run: "bunx --bun shadcn@latest" },
  { name: "npm", run: "npx shadcn@latest" },
  { name: "pnpm", run: "pnpm dlx shadcn@latest" },
  { name: "yarn", run: "yarn dlx shadcn@latest" },
] as const;

const DEVICE_ICON = { desktop: MonitorIcon, tablet: TabletIcon, mobile: SmartphoneIcon };

/**
 * An icon button that copies and says so. It is the library's own outline icon button at its small
 * size, named by a tooltip as well as a label, and the result is spoken by a status region.
 */
function CopyAction({
  text,
  label,
  done,
  icon = CopyIcon,
}: {
  text: string;
  label: string;
  done: string;
  icon?: typeof CopyIcon;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <>
      <Tooltip>
        <TooltipTrigger
          render={<Button variant="secondary" size="icon-sm" aria-label={label} />}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            } catch {
              setCopied(false);
            }
          }}
        >
          <Icon icon={copied ? CheckIcon : icon} />
        </TooltipTrigger>
        <TooltipContent>{copied ? done : label}</TooltipContent>
      </Tooltip>
      <span role="status" className="sr-only">
        {copied ? done : ""}
      </span>
    </>
  );
}

/**
 * The theme this page's look asks for, as one stylesheet for the preview frame (`.create-canvas`)
 * alone. It is built from the page's own look, not from the site's Preview settings.
 */
function CreateThemeStyle({ look }: { look: CreateLook }) {
  const css = usePreviewThemeCss(look);
  if (!hasCustomColors(look) || !css) return null;
  return <style>{css}</style>;
}

// The Create page. The site's own header is above it. Below: the choices of the look in a column
// at the start side, and the preview as the hero. The preview is a frame with its own bar (the
// screen, and how it is shown: color mode, direction and width) over a scoped canvas, like the
// stage of a component page, so the look, the mode and the direction apply to the sample and never
// to the page around it. Above the frame is one bar with the preset code and the install command.
export function CreateApp({ locale }: { locale: Locale }) {
  const m = siteMessages[locale];
  const c = m.create;
  const view = useCreateView(locale);
  const { look, code, dir, mode, device, scene, ready } = view;
  const pageTheme = usePageTheme();
  const sheet = useRef<HTMLDialogElement>(null);
  const [sheetOpened, setSheetOpened] = useState(false);
  const [manager, setManager] = useState<(typeof MANAGERS)[number]["name"]>("bun");
  const run = MANAGERS.find((item) => item.name === manager)!.run;
  const command = initCommand(code, run);
  const shareUrl = `${SITE_URL}${localePath(locale, "/create")}${view.query}`;
  // The preview is in the language of its direction, so right to left is Arabic.
  const lang = dir === "rtl" ? "ar" : "en";
  const shown = mode ?? pageTheme;

  // The look is in the address, not stored, so the header's language link takes it along: the same
  // look opens in the other language. The link is the header's, so it is set here and put back.
  useEffect(() => {
    const path = localePath(otherLocale(locale), "/create");
    const link = document.querySelector<HTMLAnchorElement>(`header a[href^="${path}"]`);
    if (!link) return;
    link.setAttribute("href", `${path}${view.query}`);
    return () => link.setAttribute("href", path);
  }, [locale, view.query]);

  const canvas = {
    dir,
    lang,
    "data-ok-shape": look.shape,
    "data-ok-colors": hasCustomColors(look) ? "" : undefined,
    "data-ok-scope": hasCustomColors(look) ? "" : undefined,
    style:
      look.radius === DEFAULT_RADIUS
        ? undefined
        : ({ "--ok-radius": `${RADIUS_REM[look.radius]}rem` } as CSSProperties),
    className: `create-canvas ${mode ?? ""}`,
  };

  return (
    <div className="create">
      <CreateThemeStyle look={look} />
      <noscript>
        <style>
          {
            ".create-frame>*{visibility:visible!important}.create-frame>.create-skeleton{display:none}"
          }
        </style>
      </noscript>

      <CreateBar
        locale={locale}
        look={look}
        onChange={view.setLook}
        onShuffle={view.shuffle}
        onReset={view.reset}
        isDefault={view.isDefault}
      />

      <dialog
        ref={sheet}
        aria-label={c.controls}
        className="sheet create-sheet"
        onClick={(event) => {
          if (event.target === sheet.current) sheet.current?.close();
        }}
      >
        {sheetOpened ? (
          <CreatePanel
            locale={locale}
            look={look}
            onChange={view.setLook}
            onShuffle={view.shuffle}
            onReset={view.reset}
            isDefault={view.isDefault}
            onClose={() => sheet.current?.close()}
          />
        ) : null}
      </dialog>

      <DockedBar
        className="create-bar"
        layer={2}
        exposeBottom="--dock-2-bottom"
        role="region"
        aria-label={c.presetBar}
      >
        <h1 className="create-title">{c.title}</h1>
        <div className="create-bar-item">
          <code dir="ltr" className="create-chip" aria-label={c.presetCode}>
            {code}
          </code>
          <CopyAction text={code} label={c.copyCode} done={m.copied} />
        </div>
        <div className="create-bar-item create-bar-command">
          <Select
            size="sm"
            value={manager}
            onValueChange={(next) => setManager(String(next) as typeof manager)}
          >
            <SelectTrigger aria-label={c.manager} className="w-24" />
            <SelectContent>
              {MANAGERS.map((item) => (
                <SelectItem key={item.name} value={item.name}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <code
            dir="ltr"
            className="create-chip create-command"
            tabIndex={0}
            aria-label={c.command}
          >
            {command}
          </code>
          <CopyAction text={command} label={c.copyCommand} done={m.copied} />
        </div>
        <div className="create-bar-item create-actions">
          {/* Only where the choices are not in a column: below the sidebar's breakpoint. */}
          <Button
            variant="secondary"
            size="sm"
            className="create-customize lg:hidden"
            aria-haspopup="dialog"
            onClick={() => {
              setSheetOpened(true);
              sheet.current?.showModal();
            }}
          >
            <Icon icon={PaletteIcon} />
            {c.openControls}
          </Button>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="secondary"
                  size="icon-sm"
                  aria-label={m.shuffle}
                  className="lg:hidden"
                />
              }
              onClick={view.shuffle}
            >
              <Icon icon={ShuffleIcon} />
            </TooltipTrigger>
            <TooltipContent>{m.shuffle}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="secondary"
                  size="icon-sm"
                  aria-label={c.startOver}
                  className="lg:hidden"
                  disabled={view.isDefault}
                />
              }
              onClick={view.reset}
            >
              <Icon icon={RefreshIcon} />
            </TooltipTrigger>
            <TooltipContent>{c.startOver}</TooltipContent>
          </Tooltip>
          <CopyAction text={shareUrl} label={c.copyLink} done={c.linkCopied} icon={LinkIcon} />
        </div>
      </DockedBar>

      <section id="create-preview" tabIndex={-1} className="create-main" aria-label={c.preview}>
        <div className="create-frame" data-ready={ready} aria-busy={!ready}>
          {/* Until the address is read the frame would show the wrong look: its shape stands in. */}
          {ready ? null : <FrameSkeleton />}
          <div className="create-frame-bar">
            <div className="create-scenes">
              <Segmented
                size="sm"
                aria-label={c.scene}
                value={scene}
                onValueChange={(next) => next && view.setScene(next as Scene)}
                options={SCENES.map((id) => ({ value: id, label: c.scenes[id] }))}
              />
            </div>
            <div className="create-switches">
              <Segmented
                size="sm"
                aria-label={c.modes}
                value={shown}
                onValueChange={(next) => next && view.setMode(next as "light" | "dark")}
                options={[
                  { value: "light", icon: SunIcon, "aria-label": m.light },
                  { value: "dark", icon: MoonIcon, "aria-label": m.dark },
                ]}
              />
              <Segmented
                size="sm"
                aria-label={c.direction}
                value={dir}
                onValueChange={(next) => next && view.setDir(next as "ltr" | "rtl")}
                options={[
                  { value: "ltr", icon: AlignLeftIcon, "aria-label": c.dirs.ltr },
                  { value: "rtl", icon: AlignRightIcon, "aria-label": c.dirs.rtl },
                ]}
              />
              <div className="create-widths">
                <Segmented
                  size="sm"
                  aria-label={c.width}
                  value={device}
                  onValueChange={(next) => next && view.setDevice(next as Device)}
                  options={DEVICES.map((name) => ({
                    value: name,
                    icon: DEVICE_ICON[name],
                    "aria-label": c.widths[name],
                  }))}
                />
              </div>
            </div>
          </div>
          <div className="create-stage" data-device={device}>
            <div {...canvas} data-testid="create-canvas">
              {/* The components' own words (Previous, Next, Show password) follow the preview's language. */}
              <MessagesProvider lang={lang}>
                <FieldLookProvider
                  variant={look.variant}
                  focusRing={look.ring}
                  // Always named: left out, it would be inherited from the site's own look around.
                  depth={depthOf(look.variant, look.depth)}
                >
                  <CreateScene scene={scene} lang={lang} />
                </FieldLookProvider>
              </MessagesProvider>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
