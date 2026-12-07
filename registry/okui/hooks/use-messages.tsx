// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";

import { resolveMessages, type Messages } from "@/lib/okui/messages";

const LangContext = createContext<string | undefined>(undefined);

export function MessagesProvider({ lang, children }: { lang: string; children: ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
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
export function useMessages(lang?: string, anchor?: RefObject<Element | null>): Messages {
  const provided = useContext(LangContext);
  const fromDom = useSyncExternalStore(
    subscribe,
    () => readDomLang(anchor),
    () => "",
  );
  return resolveMessages(lang ?? provided ?? fromDom);
}
