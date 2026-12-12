// SPDX-License-Identifier: Apache-2.0
"use client";

import { memo, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";

import { Dialog, DialogContent, DialogTitle } from "@/components/okui/dialog";
import { Icon } from "@/components/okui/icon";
import {
  ICON_FAMILIES,
  ICON_VARIANTS,
  toSvg,
  type IconData,
  type IconFamily,
  type IconVariant,
} from "@/lib/okui/icon-render";

import type { LabIcon, LabSet } from "./data";

type Look = {
  family: IconFamily | "auto";
  variant: IconVariant;
  size: number;
  stroke: number;
  absolute: boolean;
  color: string;
  secondary: string;
  surface: "light" | "dark";
};

const DEFAULTS: Look = {
  family: "auto",
  variant: "stroke",
  size: 24,
  stroke: 1.5,
  absolute: false,
  color: "",
  secondary: "",
  surface: "light",
};

const field = "h-8 rounded-md border bg-background px-2 text-sm text-foreground";
const label = "flex flex-col gap-1 text-xs text-muted-foreground";

const data = (name: string, icon: LabIcon): IconData => ({ name, ...icon });

// Arabic search ignores the marks and the hamza forms.
const plain = (text: string) => text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();

function glyphProps(look: Look) {
  return {
    variant: look.variant,
    size: look.size,
    strokeWidth: look.stroke,
    absoluteStrokeWidth: look.absolute,
    color: look.color || undefined,
    secondaryColor: look.secondary || undefined,
  };
}

const Cell = memo(function Cell({
  name,
  icon,
  look,
  review,
  open,
}: {
  name: string;
  icon: LabIcon;
  look: Look;
  review: boolean;
  open: (name: string) => void;
}) {
  return (
    <button
      type="button"
      data-icon={name}
      onClick={() => open(name)}
      className="flex min-w-0 flex-col items-center gap-2 rounded-md border p-2 ok-focus-ring hover:bg-muted"
    >
      <span className="grid min-h-12 place-items-center">
        <Icon
          icon={data(name, icon)}
          family={look.family === "auto" ? undefined : look.family}
          {...glyphProps(look)}
        />
      </span>
      <span className="w-full truncate text-center text-[11px] text-muted-foreground">{name}</span>
      {review && icon.note ? <span className="text-[11px]">{icon.note}</span> : null}
    </button>
  );
});

// A group mounts its icons the first time it comes near the screen, so the page stays quick with
// the whole set in it.
function Group({
  title,
  names,
  set,
  look,
  review,
  open,
}: {
  title: string;
  names: string[];
  set: LabSet;
  look: Look;
  review: boolean;
  open: (name: string) => void;
}) {
  const [near, setNear] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || near) return;
    const observer = new IntersectionObserver(
      (entries) => entries.some((entry) => entry.isIntersecting) && setNear(true),
      { rootMargin: "600px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [near]);
  return (
    <section ref={ref} aria-label={title} className="flex flex-col gap-2">
      <h3 className="text-sm font-medium">
        {title} <span className="text-muted-foreground tabular-nums">{names.length}</span>
      </h3>
      {near ? (
        <div
          className={
            review
              ? "grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-2"
              : "grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-2"
          }
        >
          {names.map((name) => (
            <Cell
              key={name}
              name={name}
              icon={set.icons[name]!}
              look={look}
              review={review}
              open={open}
            />
          ))}
        </div>
      ) : (
        <div style={{ minHeight: `${Math.ceil(names.length / 8) * 6}rem` }} />
      )}
    </section>
  );
}

// One icon in all fifteen combinations. Each copies its SVG.
function Detail({ name, icon, look }: { name: string; icon: LabIcon; look: Look }) {
  const [copied, setCopied] = useState("");
  const drawing = data(name, icon);
  return (
    <>
      <DialogTitle>{name}</DialogTitle>
      <p className="text-sm text-muted-foreground">
        {[...icon.tags.en, ...icon.tags.ar].join(" · ")}
      </p>
      {icon.note ? <p className="text-sm">{icon.note}</p> : null}
      <div className="grid grid-cols-5 gap-2">
        {ICON_FAMILIES.flatMap((family) =>
          ICON_VARIANTS.map((variant) => (
            <button
              key={`${family}/${variant}`}
              type="button"
              aria-label={`Copy SVG: ${family} ${variant}`}
              onClick={() => {
                const svg = toSvg(drawing, family, variant, {
                  strokeWidth: look.stroke,
                  size: look.size,
                });
                void navigator.clipboard.writeText(svg).then(() => {
                  setCopied(`Copied ${family} ${variant}`);
                });
              }}
              className="flex flex-col items-center gap-2 rounded-md border p-3 ok-focus-ring hover:bg-muted"
            >
              <Icon
                icon={drawing}
                {...glyphProps(look)}
                family={family}
                variant={variant}
                size={40}
              />
              <span className="text-center text-[11px] text-muted-foreground">
                {family}
                <br />
                {variant}
              </span>
            </button>
          )),
        )}
      </div>
      <p role="status" className="min-h-5 text-sm">
        {copied}
      </p>
    </>
  );
}

export function IconBrowser() {
  const [set, setSet] = useState<LabSet | null>(null);
  const [failed, setFailed] = useState(false);
  const [look, setLook] = useState(DEFAULTS);
  const [query, setQuery] = useState("");
  const [review, setReview] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  // The controls answer at once; the icons follow when React has time.
  const drawn = useDeferredValue(look);
  const change = <K extends keyof Look>(key: K, value: Look[K]) =>
    setLook((current) => ({ ...current, [key]: value }));

  useEffect(() => {
    void fetch("/lab/icons/data")
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then(setSet, () => setFailed(true));
  }, []);

  const groups = useMemo(() => {
    if (!set) return [];
    const words = plain(query.trim());
    const matches = (name: string) => {
      const icon = set.icons[name];
      if (!icon || (review && icon.status !== "review")) return false;
      return !words || plain([name, ...icon.tags.en, ...icon.tags.ar].join(" ")).includes(words);
    };
    return set.categories
      .map((category) => ({
        id: category.id,
        title: category.name.en,
        subcategories: category.subcategories
          .map((sub) => ({ id: sub.id, title: sub.name.en, names: sub.icons.filter(matches) }))
          .filter((sub) => sub.names.length > 0),
      }))
      .filter((category) => category.subcategories.length > 0);
  }, [set, query, review]);

  const count = groups.reduce(
    (total, category) =>
      total + category.subcategories.reduce((sum, sub) => sum + sub.names.length, 0),
    0,
  );
  const chosen = selected ? set?.icons[selected] : undefined;

  return (
    <div className="flex flex-col gap-6">
      <div className="sticky top-0 z-10 flex flex-wrap items-end gap-3 border-b bg-background py-3">
        <label className={label}>
          Search
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="name or tag"
            className={field}
          />
        </label>
        <label className={label}>
          Family
          <select
            value={look.family}
            onChange={(event) => change("family", event.target.value as Look["family"])}
            className={field}
          >
            <option value="auto">auto</option>
            {ICON_FAMILIES.map((family) => (
              <option key={family}>{family}</option>
            ))}
          </select>
        </label>
        <label className={label}>
          Variant
          <select
            value={look.variant}
            onChange={(event) => change("variant", event.target.value as IconVariant)}
            className={field}
          >
            {ICON_VARIANTS.map((variant) => (
              <option key={variant}>{variant}</option>
            ))}
          </select>
        </label>
        <label className={label}>
          Size {look.size}
          <input
            type="range"
            min={12}
            max={48}
            value={look.size}
            onChange={(event) => change("size", Number(event.target.value))}
          />
        </label>
        <label className={label}>
          Stroke {look.stroke}
          <input
            type="range"
            min={1}
            max={2.5}
            step={0.25}
            value={look.stroke}
            onChange={(event) => change("stroke", Number(event.target.value))}
          />
        </label>
        <label className="flex h-8 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={look.absolute}
            onChange={(event) => change("absolute", event.target.checked)}
          />
          Absolute stroke
        </label>
        <label className={label}>
          Color
          <input
            type="color"
            value={look.color || "#000000"}
            onChange={(event) => change("color", event.target.value)}
          />
        </label>
        <label className={label}>
          Second color
          <input
            type="color"
            value={look.secondary || "#888888"}
            onChange={(event) => change("secondary", event.target.value)}
          />
        </label>
        <button
          type="button"
          className={`${field} ok-focus-ring`}
          onClick={() => setLook((current) => ({ ...current, color: "", secondary: "" }))}
        >
          Text color
        </button>
        <label className={label}>
          Surface
          <select
            value={look.surface}
            onChange={(event) => change("surface", event.target.value as Look["surface"])}
            className={field}
          >
            <option>light</option>
            <option>dark</option>
          </select>
        </label>
        <label className="flex h-8 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={review}
            onChange={(event) => setReview(event.target.checked)}
          />
          Review only
        </label>
        <p role="status" className="ms-auto text-sm text-muted-foreground tabular-nums">
          {set ? `${count} icons` : failed ? "The icons did not load." : "Loading…"}
        </p>
      </div>

      <div
        data-testid="surface"
        className={`${drawn.surface} flex flex-col gap-8 rounded-md bg-background p-3 text-foreground`}
      >
        {set
          ? groups.map((category) => (
              <section
                key={category.id}
                aria-label={category.title}
                className="flex flex-col gap-4"
              >
                <h2 className="text-lg font-semibold">{category.title}</h2>
                {category.subcategories.map((sub) => (
                  <Group
                    key={sub.id}
                    title={sub.title}
                    names={sub.names}
                    set={set}
                    look={drawn}
                    review={review}
                    open={setSelected}
                  />
                ))}
              </section>
            ))
          : null}
      </div>

      <Dialog open={chosen !== undefined} onOpenChange={(next) => !next && setSelected(null)}>
        <DialogContent size="lg" showClose>
          {selected && chosen ? <Detail name={selected} icon={chosen} look={look} /> : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
