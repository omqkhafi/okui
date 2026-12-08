// SPDX-License-Identifier: Apache-2.0
import type { Metadata } from "next";

import { Button } from "@/components/okui/button";
import { Separator } from "@/components/okui/separator";

export const metadata: Metadata = { title: "Separator fixtures" };

// A page of separators for the browser specs. It is a fixture, not a demo.
export default function Page() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 p-6">
      <h1 className="text-2xl font-semibold">Separator fixtures</h1>

      <section aria-label="Modes" className="flex flex-col gap-3">
        <div data-testid="block">
          <p>Above</p>
          <Separator data-testid="default" className="my-2" />
          <p>Between</p>
          <Separator data-testid="semantic" decorative={false} className="my-2" />
          <p>Below</p>
        </div>
        <div className="flex h-8 items-center gap-3">
          <span>Left</span>
          <Separator data-testid="semantic-vertical" orientation="vertical" decorative={false} />
          <span>Right</span>
        </div>
      </section>

      <section aria-label="Toolbar">
        <div
          role="toolbar"
          aria-label="Edit"
          data-testid="toolbar"
          className="flex items-center gap-2 rounded-lg border p-1"
        >
          <Button variant="ghost" size="sm">
            Cut
          </Button>
          <Button variant="ghost" size="sm">
            Copy
          </Button>
          <Separator data-testid="toolbar-separator" orientation="vertical" />
          <Button variant="ghost" size="sm">
            Paste
          </Button>
          <Button variant="ghost" size="icon" aria-label="Taller" className="h-12" />
        </div>
      </section>

      <section aria-label="Inline">
        <p data-testid="inline" className="text-sm">
          <a href="#privacy">Privacy</a>
          <Separator data-testid="inline-separator" orientation="vertical" className="mx-3" />
          <a href="#terms">Terms</a>
          <Separator orientation="vertical" className="mx-3" />
          <a href="#cookies">Cookies</a>
        </p>
        <nav aria-label="Legal" data-testid="nav" className="flex items-center gap-3 text-sm">
          <a href="#privacy">Privacy</a>
          <Separator orientation="vertical" />
          <a href="#terms">Terms</a>
        </nav>
      </section>

      <section aria-label="Radius" className="flex flex-col gap-3">
        <Separator data-testid="classed" className="h-2 bg-[rgb(1,2,3)]" />
        <Separator data-testid="rendered" render={<hr />} />
      </section>
    </main>
  );
}
