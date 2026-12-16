// SPDX-License-Identifier: Apache-2.0
"use client";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { Input } from "@/components/okui/input";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

// The same soft Input on the three surfaces it is used on: the page, a card (raised) and an open
// popover (overlay). A soft field is a wash of the text color, so one step of it reads the same on
// each. The screenshots of the layers PR are taken here.
export function Surfaces() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 p-6">
      <h1 className="text-2xl font-semibold">Layers: a soft field on each surface</h1>

      <section aria-label="Page" data-surface="page" className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">Page</h2>
        <Input aria-label="On the page" placeholder="On the page" variant="soft" fullWidth />
      </section>

      <section aria-label="Card" data-surface="card" className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">Card</h2>
        <Card>
          <CardHeader>
            <CardTitle>Billing</CardTitle>
          </CardHeader>
          <CardContent>
            <Input aria-label="In a card" placeholder="In a card" variant="soft" fullWidth />
          </CardContent>
        </Card>
      </section>

      <section aria-label="Popover" data-surface="popover" className="flex min-h-56 flex-col gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">Popover</h2>
        <Popover defaultOpen>
          <PopoverTrigger render={<Button variant="secondary" className="w-fit" />}>
            Open
          </PopoverTrigger>
          <PopoverContent align="start">
            <PopoverHeader>
              <PopoverTitle>Rename</PopoverTitle>
              <PopoverDescription>Pick a name people will know.</PopoverDescription>
            </PopoverHeader>
            <Input aria-label="In a popover" placeholder="In a popover" variant="soft" fullWidth />
          </PopoverContent>
        </Popover>
      </section>
    </main>
  );
}
