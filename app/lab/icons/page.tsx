// SPDX-License-Identifier: Apache-2.0
import type { Metadata } from "next";

import { Icon } from "@/components/okui/icon";
import { ArrowRightIcon } from "@/lib/okui/icons/arrow-right";
import { FolderIcon } from "@/lib/okui/icons/folder";
import { SearchIcon } from "@/lib/okui/icons/search";

import { IconBrowser } from "./browser";

export const metadata: Metadata = { title: "Icons" };

// The family an icon picks from the shape around it, and its mirroring, both as CSS in server HTML.
// The browser specs read these.
function Fixtures() {
  return (
    <section aria-labelledby="fixtures-title" className="flex flex-wrap gap-3 text-sm">
      <h2 id="fixtures-title" className="sr-only">
        Fixtures
      </h2>
      <div data-testid="shape-none" className="flex items-center gap-2 rounded-md border p-3">
        <Icon icon={FolderIcon} size={32} />
        no shape
      </div>
      <div data-ok-shape="sharp" className="flex items-center gap-2 border p-3">
        <span data-testid="shape-sharp">
          <Icon icon={FolderIcon} size={32} />
        </span>
        sharp
        <div
          data-ok-shape="rounded"
          data-testid="shape-nested"
          className="flex items-center gap-2 rounded-md border p-2"
        >
          <Icon icon={FolderIcon} size={32} />
          rounded inside
        </div>
      </div>
      <div dir="rtl" data-testid="rtl" className="flex items-center gap-2 rounded-md border p-3">
        <Icon icon={ArrowRightIcon} size={32} />
        <Icon icon={SearchIcon} size={32} />
        rtl
      </div>
    </section>
  );
}

// Every icon of the set, for review. Not part of the site.
export default function Page() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">Icons</h1>
      <Fixtures />
      <IconBrowser />
    </main>
  );
}
