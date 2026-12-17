// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { createToaster, Toaster } from "@/components/okui/toast";
import { UndoToaster, useUndoToast } from "@/components/okui/undo-toast";

import { MessagesProvider } from "@/hooks/okui/use-messages";

import { COPY, type Lang } from "./copy";

// The toast surfaces, measured by tests/e2e/geometry.e2e.ts in light and dark, left to right and
// right to left. Three regions, each on an edge of its own so they never cover one another:
//
// - `flat` (top start) holds four toasts with the stack held open (`expanded`), so each is measured
//   in full: a single line with an action, a title with a description and two actions, an error with a
//   description and the close button, and a title alone.
// - `stack` (bottom end) holds three toasts in a closed stack, the newest in front and two behind.
// - the undo toast (bottom center) holds one removal with a window of a minute, so the ring has
//   seconds in it.
//
// Every toast lasts forever, so the page stays as it was drawn. The ids make drawing twice (React's
// development double effect) add nothing twice. `?lang=ar` draws the Arabic words, in the page's
// own language and direction, which is what the Arabic cases of the spec and the screenshots use.
const flat = createToaster({ duration: Infinity });
const stack = createToaster({ duration: Infinity });

export function Toasts({ lang }: { lang: Lang }) {
  const undo = useUndoToast<{ name: string }>({ duration: 60_000 });
  const pushed = React.useRef(false);
  const words = COPY[lang];

  React.useEffect(() => {
    // Oldest first: each new toast goes in front.
    flat({ id: "flat-title", title: words.title, dismissible: false });
    flat({
      id: "flat-error",
      type: "error",
      title: words.error,
      description: words.errorDescription,
    });
    flat({
      id: "flat-two",
      type: "success",
      title: words.two,
      description: words.twoDescription,
      cancel: { label: words.dismiss },
      action: { label: words.view },
    });
    flat({ id: "flat-action", title: words.action, action: { label: words.undo } });

    stack({ id: "stack-1", title: words.first, description: words.firstDescription });
    stack({ id: "stack-2", title: words.second, description: words.secondDescription });
    stack({ id: "stack-3", title: words.third, description: words.thirdDescription });

    if (!pushed.current) {
      pushed.current = true;
      undo.push({ key: "report", item: { name: "Q3 report.pdf" } });
    }
  }, [undo, words]);

  return (
    <MessagesProvider lang={lang}>
      <main
        lang={lang}
        dir={lang === "ar" ? "rtl" : undefined}
        className="flex min-h-screen items-center justify-center p-6"
      >
        <header className="flex max-w-xs flex-col gap-2 text-center">
          <h1 className="text-2xl font-semibold">{words.heading}</h1>
          <p className="text-sm text-muted-foreground">{words.intro}</p>
        </header>
        <Toaster toaster={flat} position="top-start" expanded maxVisible={4} closeButton />
        <Toaster toaster={stack} position="bottom-end" />
        <UndoToaster controller={undo} position="bottom-center" />
      </main>
    </MessagesProvider>
  );
}
