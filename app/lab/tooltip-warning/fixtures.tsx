// SPDX-License-Identifier: Apache-2.0
"use client";

import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

// The development warning for a tooltip that holds something to press. It is a page of its own so
// that the warning cannot color the console of the other fixtures.
export function Fixtures() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">Tooltip warning fixtures</h1>
      <Tooltip>
        <TooltipTrigger render={<Button variant="secondary" />}>Plain</TooltipTrigger>
        <TooltipContent data-testid="plain-content">Only text here</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger render={<Button variant="secondary" />}>With a link</TooltipTrigger>
        <TooltipContent data-testid="link-content">
          Read <a href="#more">more</a>
        </TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger render={<Button variant="secondary" />}>With a button</TooltipTrigger>
        <TooltipContent data-testid="button-content">
          <button type="button">Undo</button>
        </TooltipContent>
      </Tooltip>
    </main>
  );
}
