// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ElementType,
} from "react";

import { Button } from "@/components/okui/button";
import { Drawer, DrawerBody, DrawerContent, DrawerTitle } from "@/components/okui/drawer";

import { fill } from "../../_lib/colors-page";
import { filterSet, iconCount, searchTexts, type Drawn, type IconSet } from "../../_lib/icons-view";
import type { Locale } from "../../_lib/locale";
import { IconsGrid } from "./icons-grid";
import { IconDetails } from "./icons-panel";
import { IconsGridSkeleton, IconsPanelSkeleton } from "./icons-skeleton";
import { IconsToolbar, type CategoryName, type IconsMessages } from "./icons-toolbar";
import { iconVars } from "./icons-vars";
import { useIconsView } from "./use-icons-view";

/** The icon the panel shows before one is chosen. */
const FIRST_ICON = "home";
const WIDE = "(min-width: 64rem)";

const watchWidth = (change: () => void) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
};

/** Whether the panel has room beside the grid. `null` on the server, where it is not known. */
const useWide = () =>
  useSyncExternalStore<boolean | null>(
    watchWidth,
    () => window.matchMedia(WIDE).matches,
    () => null,
  );

function useIconSet() {
  const [set, setSet] = useState<IconSet | null>(null);
  const [failed, setFailed] = useState(false);
  const load = useCallback(() => {
    void fetch("/icons.json")
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then(setSet, () => setFailed(true));
  }, []);
  useEffect(load, [load]);
  const retry = () => {
    setFailed(false);
    load();
  };
  return { set, failed, retry };
}

export function IconsApp({
  locale,
  m,
  categories,
  total,
}: {
  locale: Locale;
  m: IconsMessages;
  categories: readonly CategoryName[];
  total: number;
}) {
  const { view, change } = useIconsView();
  const { set, failed, retry } = useIconSet();
  const wide = useWide();
  // `null` until the reader opens or closes the sheet: a link that names an icon opens it.
  const [sheet, setSheet] = useState<boolean | null>(null);
  // The field and the controls answer at once; the grid follows when React has time.
  const query = useDeferredValue(view.query);
  const family = useDeferredValue(view.family);
  const variant = useDeferredValue(view.variant);

  const texts = useMemo(() => searchTexts(set?.icons ?? {}), [set]);
  const shown = useMemo(
    () => (set ? filterSet(set.categories, texts, query, view.category) : []),
    [set, texts, query, view.category],
  );
  const count = useMemo(() => iconCount(shown), [shown]);

  const chosen = view.icon && set?.icons[view.icon] ? view.icon : "";
  const selected = chosen || (wide && set ? FIRST_ICON : "");
  const icon = selected ? set?.icons[selected] : undefined;
  const category = useMemo(
    () =>
      set?.categories.find((entry) =>
        entry.subcategories.some((sub) => sub.icons.includes(selected)),
      )?.name[locale] ?? "",
    [set, selected, locale],
  );

  const pick = useCallback(
    (name: string) => {
      change({ icon: name });
      if (window.matchMedia(WIDE).matches === false) setSheet(true);
    },
    [change],
  );

  const { family: shape, variant: style, stroke, color, secondary } = view;
  // One object until a choice about the drawing changes, so typing does not draw the panel again.
  const drawn = useMemo<Drawn>(
    () => ({ family: shape, variant: style, stroke, color, secondary }),
    [shape, style, stroke, color, secondary],
  );
  const loading = !set && !failed;
  const status =
    !set || count === total
      ? fill(m.count, { count: total })
      : fill(m.shown, { shown: count, total });
  const details = (title?: ElementType) =>
    icon ? (
      <IconDetails
        name={selected}
        icon={icon}
        view={drawn}
        category={category}
        m={m}
        title={title}
      />
    ) : null;

  return (
    <>
      <IconsToolbar
        view={view}
        change={change}
        categories={categories}
        locale={locale}
        m={m}
        status={status}
        listed={set ? count : total}
      />
      <div className="icons-main">
        <div className="icons-list" style={iconVars(view)} aria-busy={loading}>
          {failed ? (
            <div className="icons-message" role="status">
              {m.failed}
              <Button variant="secondary" size="sm" onClick={retry}>
                {m.retry}
              </Button>
            </div>
          ) : !set ? (
            <>
              <span role="status" className="sr-only">
                {m.loading}
              </span>
              <IconsGridSkeleton />
            </>
          ) : count === 0 ? (
            <div className="icons-message">
              <p>
                {m.empty} <bdi>{view.query}</bdi>
              </p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => change({ query: "", category: "" })}
              >
                {m.clearSearch}
              </Button>
            </div>
          ) : (
            <IconsGrid
              categories={shown}
              icons={set.icons}
              family={family}
              variant={variant}
              size={view.size}
              selected={selected}
              pick={pick}
              locale={locale}
              m={m}
            />
          )}
        </div>
        {/* Until the width is known the panel holds its place; narrow screens hide it by CSS. */}
        {wide || (wide === null && loading) ? (
          <aside className="icons-panel" aria-label={m.panel} data-loading={loading || undefined}>
            {loading ? <IconsPanelSkeleton /> : details()}
          </aside>
        ) : null}
      </div>
      <Drawer
        open={wide === false && (sheet ?? chosen !== "") && icon !== undefined}
        onOpenChange={setSheet}
      >
        <DrawerContent showClose>
          <DrawerBody>{details(DrawerTitle)}</DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
}
