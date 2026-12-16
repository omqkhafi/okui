// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useState, type ReactNode } from "react";

import { Badge } from "@/components/okui/badge";
import { MessagesProvider } from "@/hooks/okui/use-messages";

declare global {
  interface Window {
    __badges?: { language?: (lang: string) => void };
  }
}

// What a host does when the language of the page changes: the specs call `window.__badges.language`.
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState("en");
  useEffect(() => {
    window.__badges = { language: setLang };
    return () => {
      delete window.__badges;
    };
  }, []);
  return <MessagesProvider lang={lang}>{children}</MessagesProvider>;
}

// Removable badges the browser specs click: the state lives here, since a badge removes nothing.
export function RemoveFixture() {
  const [tags, setTags] = useState(["Design", "Billing", "الفواتير"]);
  const [removed, setRemoved] = useState("");
  return (
    <div className="flex flex-wrap items-center gap-3">
      {tags.map((tag) => (
        <Badge
          key={tag}
          variant="secondary"
          data-testid={`remove-${tag}`}
          onRemove={() => {
            setTags((all) => all.filter((item) => item !== tag));
            setRemoved(tag);
          }}
        >
          {tag}
        </Badge>
      ))}
      <Badge
        variant="secondary"
        onRemove={() => {}}
        removeLabel="Clear filter"
        data-testid="remove-own"
      >
        Own label
      </Badge>
      <output data-testid="removed">{removed}</output>
    </div>
  );
}
