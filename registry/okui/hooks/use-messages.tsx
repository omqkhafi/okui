// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";

import {
  mergeMessages,
  resolveLocale,
  resolveMessages,
  type Locale,
  type Messages,
  type PartialMessages,
} from "@/lib/okui/messages";

type Context = {
  lang?: string;
  /** A team's own wording, per language, laid over the built-in table. */
  messages?: Partial<Record<Locale, PartialMessages>>;
};

const MessagesContext = createContext<Context>({});

/**
 * Sets the language of every OKUI component below it, and optionally replaces any of their
 * text. `messages` is keyed by language and may name only the entries that differ. Memoize it
 * in the caller: a new object each render makes every message change identity.
 */
export function MessagesProvider({
  lang,
  messages,
  children,
}: {
  lang: string;
  messages?: Context["messages"];
  children: ReactNode;
}) {
  const value = useMemo(() => ({ lang, messages }), [lang, messages]);
  return <MessagesContext.Provider value={value}>{children}</MessagesContext.Provider>;
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
    subtree: true,
  });
  return () => observer.disconnect();
}

function readDomLang(anchor?: RefObject<Element | null>) {
  const nearest = anchor?.current?.closest("[lang]") ?? document.documentElement;
  return nearest.getAttribute("lang") ?? "";
}

// Server and first client render use the English fallback, then the DOM language
// takes over after hydration, so the markup always matches.
function useLang(lang?: string, anchor?: RefObject<Element | null>) {
  const provided = useContext(MessagesContext);
  const fromDom = useSyncExternalStore(
    subscribe,
    () => readDomLang(anchor),
    () => "",
  );
  return { language: lang ?? provided.lang ?? fromDom, replaced: provided.messages };
}

/** The language of the page as OKUI knows it: `ar` or `en`. */
export function useLocale(lang?: string, anchor?: RefObject<Element | null>): Locale {
  return resolveLocale(useLang(lang, anchor).language);
}

export function useMessages(lang?: string, anchor?: RefObject<Element | null>): Messages {
  const { language, replaced } = useLang(lang, anchor);
  const locale = resolveLocale(language);
  const changes = replaced?.[locale];
  return useMemo(
    () => (changes ? mergeMessages(resolveMessages(language), changes) : resolveMessages(language)),
    [language, changes],
  );
}
