// SPDX-License-Identifier: Apache-2.0
"use client";

import { useId, useMemo, useState, useSyncExternalStore, type CSSProperties } from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Checkbox } from "@/components/okui/checkbox";
import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";

import { parseHex, toOklchString } from "../../_lib/color";
import type { SiteMessages } from "../../_lib/messages";
import { ACCENT_NAMES, BASE_NAMES, paletteScale, type PaletteName } from "../../_lib/palettes";
import { SITE_URL } from "../../_lib/site";
import {
  COLOR_FORMATS,
  DEFAULT_CHOICE,
  accentItemName,
  baseItemName,
  choiceToParams,
  generateTheme,
  paramsToChoice,
  themeCss,
  type AccentChoice,
  type BaseChoice,
  type ColorFormat,
  type ThemeChoice,
  type Tokens,
} from "../../_lib/theme-gen";
import { CopyButton } from "../copy-button";
import { Tabs } from "../tabs";

type Messages = SiteMessages["themes"]["generator"];
type CopyLabels = { copy: string; copied: string; failed: string };

const MANAGERS = [
  { name: "bun", run: "bunx --bun shadcn@latest" },
  { name: "npm", run: "npx shadcn@latest" },
  { name: "pnpm", run: "pnpm dlx shadcn@latest" },
  { name: "yarn", run: "yarn dlx shadcn@latest" },
] as const;

const CHOICE =
  "ok-focus-ring ok-press inline-flex min-h-9 items-center justify-center gap-2 rounded-(--ok-radius-control) border px-3 text-sm whitespace-nowrap";
const CHOICE_ON = "border-foreground bg-accent text-accent-foreground";
const CHOICE_OFF = "border-border text-foreground ok-hover";

const capital = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);
const swatch = (name: PaletteName, step: 100 | 300 | 500 | 600 | 900) =>
  toOklchString(paletteScale(name)[step]);

const DEFAULT_TINT = { hue: 250, chroma: 0.02 };
const DEFAULT_COLOR = "#7c3aed";

// The tokens as inline custom properties: a block that sets them looks the way a page with that
// theme would, and so do the components inside it, because they read the tokens and nothing else.
function scope(tokens: Tokens): CSSProperties {
  const vars: Record<string, string> = { "--ok-ring-color": "var(--ring)" };
  for (const [name, value] of Object.entries(tokens)) vars[`--${name}`] = value;
  return vars as CSSProperties;
}

// ---- The choice -----------------------------------------------------------------------------

function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`${CHOICE} ${selected ? CHOICE_ON : CHOICE_OFF}`}
    >
      {children}
    </button>
  );
}

const HUES =
  "linear-gradient(to right, oklch(0.75 0.12 0), oklch(0.75 0.12 60), oklch(0.75 0.12 120), oklch(0.75 0.12 180), oklch(0.75 0.12 240), oklch(0.75 0.12 300), oklch(0.75 0.12 360))";

function Group({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-3 border-0 p-0">
      <legend className="float-start mb-1 w-full p-0">
        <span className="text-sm font-medium">{title}</span>
        <span className="ms-2 text-sm text-muted-foreground">{hint}</span>
      </legend>
      <div className="flex flex-wrap gap-2 clear-both">{children}</div>
    </fieldset>
  );
}

// ---- The preview ----------------------------------------------------------------------------

const BARS = [
  { height: "h-6", bar: "bg-(--chart-1)" },
  { height: "h-10", bar: "bg-(--chart-2)" },
  { height: "h-8", bar: "bg-(--chart-3)" },
  { height: "h-12", bar: "bg-(--chart-4)" },
  { height: "h-5", bar: "bg-(--chart-5)" },
] as const;

function Sample({ tokens, label, m }: { tokens: Tokens; label: string; m: Messages }) {
  const id = useId();
  const s = m.sample;
  return (
    <div
      style={scope(tokens)}
      className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-background p-4 text-foreground"
    >
      <p className="text-xs font-medium tracking-wide text-muted-foreground">{label}</p>
      <Card className="w-full">
        <CardHeader>
          <CardTitle>{s.title}</CardTitle>
          <CardDescription>{s.description}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-name`}>{s.name}</Label>
            <Input fullWidth id={`${id}-name`} placeholder={s.namePlaceholder} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm">{s.upgrade}</Button>
            <Button size="sm" variant="secondary">
              {s.invite}
            </Button>
            <Button size="sm" variant="outline">
              {s.cancel}
            </Button>
            <Button size="sm" variant="destructive">
              {s.remove}
            </Button>
          </div>
          <div className="flex flex-col gap-2">
            <Label>
              <Switch defaultChecked />
              {s.notify}
            </Label>
            <Label>
              <Checkbox defaultChecked />
              {s.remember}
            </Label>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="success">{s.paid}</Badge>
            <Badge variant="warning">{s.due}</Badge>
            <Badge variant="info">{s.news}</Badge>
            <Badge variant="destructive">{s.failed}</Badge>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm text-muted-foreground">{s.seats}</p>
            <div dir="ltr" className="flex h-12 items-end gap-2">
              {BARS.map((bar) => (
                <span key={bar.bar} className={`w-full rounded-sm ${bar.height} ${bar.bar}`} />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ---- The output -----------------------------------------------------------------------------

function CodeText({ text, labels, tall }: { text: string; labels: CopyLabels; tall?: boolean }) {
  return (
    <div dir="ltr" className="relative rounded-xl border border-border bg-muted">
      <pre
        tabIndex={0}
        className={`m-0 overflow-auto p-4 pe-14 font-mono text-[0.8125rem] leading-6 break-all whitespace-pre-wrap ${
          tall ? "max-h-96" : ""
        }`}
      >
        {text}
      </pre>
      <div className="absolute end-2 top-2">
        <CopyButton
          text={text}
          label={labels.copy}
          done={labels.copied}
          failed={labels.failed}
          className="size-8! min-h-8!"
        />
      </div>
    </div>
  );
}

// The CLI items of a choice. Two presets are two items the registry already has; anything else is
// served by the route, with the choice in its address.
function installTarget(choice: ThemeChoice): { items: string[] } | { url: string } {
  const { base, accent } = choice;
  if (base.kind === "palette" && accent.kind !== "custom") {
    return {
      items: [
        baseItemName(base.name),
        ...(accent.kind === "palette" ? [accentItemName(accent.name)] : []),
      ],
    };
  }
  return { url: `${SITE_URL}/r/theme?${choiceToParams(choice).toString()}` };
}

// ---- The generator --------------------------------------------------------------------------

// The address is the state. The choice is read from the query, and every change writes the query
// back, so a link to the page is a link to the choice, and the browser's own address bar is the
// one place it lives. The server renders the default; after hydration the real query is read.
const searchListeners = new Set<() => void>();
function subscribeSearch(listener: () => void) {
  searchListeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    searchListeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}
const readSearch = () => window.location.search;
const serverSearch = () => "";

function writeChoice(choice: ThemeChoice) {
  const { base, accent } = choice;
  const isDefault = base.kind === "palette" && base.name === "neutral" && accent.kind === "base";
  const query = isDefault ? "" : `?${choiceToParams(choice).toString()}`;
  const { pathname, hash } = window.location;
  window.history.replaceState(null, "", `${pathname}${query}${hash}`);
  for (const listener of searchListeners) listener();
}

export function ThemeGenerator({ m, labels }: { m: Messages; labels: CopyLabels }) {
  const search = useSyncExternalStore(subscribeSearch, readSearch, serverSearch);
  const parsed = useMemo(() => paramsToChoice(new URLSearchParams(search)), [search]);
  const choice = parsed.ok ? parsed.choice : DEFAULT_CHOICE;
  const { base, accent } = choice;
  // What is typed in the hex field before it is a color. Cleared when the field is left.
  const [draft, setDraft] = useState<string | null>(null);
  const [format, setFormat] = useState<ColorFormat>("oklch");

  const tint = base.kind === "tint" ? base : { kind: "tint" as const, ...DEFAULT_TINT };
  const color = accent.kind === "custom" ? accent.color : DEFAULT_COLOR;
  const generated = useMemo(() => generateTheme({ base, accent }), [base, accent]);

  const target = installTarget(choice);
  const css = useMemo(() => themeCss(generated, format), [generated, format]);
  const hexText = draft ?? color;
  const customAccent = accent.kind === "custom";
  const customBase = base.kind === "tint";
  const accentLabel = (name: string) => capital(name);

  const setBase = (next: BaseChoice) => writeChoice({ base: next, accent });
  const setAccent = (next: AccentChoice) => writeChoice({ base, accent: next });
  const reset = () => {
    setDraft(null);
    writeChoice(DEFAULT_CHOICE);
  };

  function pickColor(next: string) {
    setDraft(next);
    if (!parseHex(next)) return;
    const hex = `#${next.replace(/^#/, "").toLowerCase()}`;
    setAccent({
      kind: "custom",
      color: hex.length === 4 ? `#${[...hex.slice(1)].map((c) => c + c).join("")}` : hex,
    });
  }

  const commandTabs = (
    <Tabs
      label={m.command}
      variant="line"
      items={MANAGERS.map((manager) => {
        const text =
          "items" in target
            ? `${manager.run} add ${target.items.map((item) => `@okui/${item}`).join(" ")}`
            : `${manager.run} add "${target.url}"`;
        return {
          id: manager.name,
          label: manager.name,
          panel: <CodeText text={text} labels={labels} />,
        };
      })}
    />
  );

  return (
    <div className="not-prose my-6 flex flex-col gap-8">
      <Group title={m.base} hint={m.baseHint}>
        {BASE_NAMES.map((name) => (
          <Chip
            key={name}
            selected={base.kind === "palette" && base.name === name}
            onClick={() => setBase({ kind: "palette", name })}
          >
            <span className="flex -space-x-1 rtl:space-x-reverse" aria-hidden="true">
              {([100, 300, 600, 900] as const).map((step) => (
                <span
                  key={step}
                  className="size-4 rounded-full ring-1 ring-foreground/15"
                  style={{ backgroundColor: swatch(name, step) }}
                />
              ))}
            </span>
            {capital(name)}
          </Chip>
        ))}
        <Chip selected={customBase} onClick={() => setBase(tint)}>
          <span
            aria-hidden="true"
            className="size-4 rounded-full ring-1 ring-foreground/15"
            style={{ backgroundImage: HUES }}
          />
          {m.tint}
        </Chip>
        {customBase && (
          <div className="grid w-full gap-4 rounded-xl border border-border p-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm">
              {m.hue}
              <input
                type="range"
                dir="ltr"
                min={0}
                max={360}
                step={1}
                value={tint.hue}
                onChange={(event) => {
                  setBase({ ...tint, hue: Number(event.target.value) });
                }}
                style={{ backgroundImage: HUES }}
                className="ok-focus-ring h-2 w-full cursor-pointer appearance-none rounded-full"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm">
              {m.amount}
              <input
                type="range"
                dir="ltr"
                min={0}
                max={0.04}
                step={0.001}
                value={tint.chroma}
                onChange={(event) => {
                  setBase({ ...tint, chroma: Number(event.target.value) });
                }}
                className="ok-focus-ring w-full cursor-pointer accent-foreground"
              />
            </label>
          </div>
        )}
      </Group>

      <Group title={m.accent} hint={m.accentHint}>
        <Chip selected={accent.kind === "base"} onClick={() => setAccent({ kind: "base" })}>
          <span
            aria-hidden="true"
            className="size-4 rounded-full ring-1 ring-foreground/15"
            style={{ backgroundColor: generated.light.primary }}
          />
          {m.accentBase}
        </Chip>
        {ACCENT_NAMES.map((name) => (
          <Chip
            key={name}
            selected={accent.kind === "palette" && accent.name === name}
            onClick={() => setAccent({ kind: "palette", name })}
          >
            <span
              aria-hidden="true"
              className="size-4 rounded-full ring-1 ring-foreground/15"
              style={{ backgroundColor: swatch(name, 600) }}
            />
            {accentLabel(name)}
          </Chip>
        ))}
        <Chip selected={customAccent} onClick={() => setAccent({ kind: "custom", color })}>
          <span
            aria-hidden="true"
            className="size-4 rounded-full ring-1 ring-foreground/15"
            style={{
              backgroundImage: "conic-gradient(red, yellow, lime, aqua, blue, magenta, red)",
            }}
          />
          {m.custom}
        </Chip>
        {customAccent && (
          <div className="flex w-full flex-wrap items-end gap-4 rounded-xl border border-border p-4">
            <label className="flex flex-col gap-2 text-sm">
              {m.pick}
              <input
                type="color"
                value={color}
                onChange={(event) => pickColor(event.target.value)}
                className="ok-focus-ring h-10 w-16 cursor-pointer rounded-md border border-border bg-transparent p-1"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm">
              {m.hex}
              <Input
                dir="ltr"
                value={hexText}
                onChange={(event) => pickColor(event.target.value)}
                onBlur={() => setDraft(null)}
                aria-invalid={parseHex(hexText) === null || undefined}
                maxLength={7}
                spellCheck={false}
                autoComplete="off"
              />
            </label>
          </div>
        )}
      </Group>

      {generated.adjusted && (
        <p role="status" className="m-0 rounded-xl border border-border bg-muted p-3 text-sm">
          {m.adjusted}
        </p>
      )}

      <section aria-label={m.preview} className="flex flex-col gap-3">
        <div className="grid gap-4 lg:grid-cols-2">
          <Sample tokens={generated.light} label={m.light} m={m} />
          <Sample tokens={generated.dark} label={m.dark} m={m} />
        </div>
      </section>

      <section aria-label={m.install} className="flex flex-col gap-3">
        <Tabs
          label={m.install}
          variant="pill"
          trailing={
            <button type="button" onClick={reset} className={`${CHOICE} ${CHOICE_OFF} ms-auto`}>
              {m.reset}
            </button>
          }
          items={[
            {
              id: "command",
              label: m.command,
              panel: (
                <div className="flex flex-col gap-3 pt-3">
                  {commandTabs}
                  <p className="m-0 text-sm text-muted-foreground">
                    {"items" in target ? m.cmdPresets : m.cmdCustom} {m.shareHint}
                  </p>
                </div>
              ),
            },
            {
              id: "css",
              label: m.css,
              panel: (
                <div className="flex flex-col gap-3 pt-3">
                  <div role="group" aria-label={m.format} className="flex flex-wrap gap-2">
                    {COLOR_FORMATS.map((id) => (
                      <Chip key={id} selected={format === id} onClick={() => setFormat(id)}>
                        {id === "oklch" ? "OKLCH" : id === "hex" ? "Hex" : id.toUpperCase()}
                      </Chip>
                    ))}
                  </div>
                  <CodeText text={css} labels={labels} tall />
                </div>
              ),
            },
          ]}
        />
      </section>
    </div>
  );
}
