// SPDX-License-Identifier: Apache-2.0
"use client";

import { registerShortcut } from "@ui-sdk/core/shortcuts";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog";
import * as React from "react";

import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipShortcut,
  TooltipTrigger,
} from "@/components/okui/tooltip";
import { SettingsIcon } from "@/lib/okui/icons/settings";
import { TextBoldIcon } from "@/lib/okui/icons/text-bold";
import { TextItalicIcon } from "@/lib/okui/icons/text-italic";

const SIDES = ["top", "bottom", "inline-start", "inline-end", "left", "right"] as const;
const ALIGNS = ["start", "center", "end"] as const;

function Pressed() {
  const [count, setCount] = React.useState(0);
  return (
    <div className="flex items-center gap-3">
      <Tooltip>
        <TooltipTrigger
          data-testid="press-trigger"
          render={<Button variant="secondary" onClick={() => setCount((n) => n + 1)} />}
        >
          Press me
        </TooltipTrigger>
        <TooltipContent data-testid="press-content">Press tip</TooltipContent>
      </Tooltip>
      <span data-testid="press-count">{count}</span>
    </div>
  );
}

function Shortcuts() {
  const [saved, setSaved] = React.useState(0);
  React.useEffect(() => registerShortcut("mod+s", () => setSaved((n) => n + 1)), []);
  return (
    <div className="flex items-center gap-3">
      <Tooltip type="label" shortcut="mod+s">
        <TooltipTrigger
          data-testid="shortcut-trigger"
          render={<Button size="icon" variant="secondary" />}
        >
          <Icon icon={SettingsIcon} />
        </TooltipTrigger>
        <TooltipContent data-testid="shortcut-content">
          Save
          <TooltipShortcut data-testid="shortcut-keys" />
        </TooltipContent>
      </Tooltip>
      <Tooltip type="label" shortcut="mod+1">
        <TooltipTrigger
          data-testid="shortcut-digit-trigger"
          render={<Button size="icon" variant="secondary" />}
        >
          <Icon icon={SettingsIcon} />
        </TooltipTrigger>
        <TooltipContent data-testid="shortcut-digit-content">
          Tab one
          <TooltipShortcut data-testid="shortcut-digit-keys" />
        </TooltipContent>
      </Tooltip>
      <span data-testid="shortcut-count">{saved}</span>
    </div>
  );
}

export function Fixtures() {
  const [open, setOpen] = React.useState(false);
  const [events, setEvents] = React.useState<string[]>([]);
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 p-6 pb-64">
      <h1 className="text-2xl font-semibold">Tooltip fixtures</h1>

      <section aria-label="Delay" className="flex flex-wrap items-center gap-4">
        <Tooltip>
          <TooltipTrigger data-testid="default-trigger" render={<Button variant="secondary" />}>
            Default delay
          </TooltipTrigger>
          <TooltipContent data-testid="default-content">Opens after 200 ms</TooltipContent>
        </Tooltip>
        <Tooltip delay={0}>
          <TooltipTrigger data-testid="zero-trigger" render={<Button variant="secondary" />}>
            Delay 0
          </TooltipTrigger>
          <TooltipContent data-testid="zero-content">Own delay 0</TooltipContent>
        </Tooltip>
        <Tooltip closeDelay={400}>
          <TooltipTrigger data-testid="linger-trigger" render={<Button variant="secondary" />}>
            Close delay 400
          </TooltipTrigger>
          <TooltipContent data-testid="linger-content">Lingers</TooltipContent>
        </Tooltip>
        <Tooltip disabled>
          <TooltipTrigger data-testid="off-trigger" render={<Button variant="secondary" />}>
            Off
          </TooltipTrigger>
          <TooltipContent data-testid="off-content">Never shown</TooltipContent>
        </Tooltip>
        <Pressed />
      </section>

      <section aria-label="Provider" className="flex flex-wrap items-center gap-4">
        <TooltipProvider delay={700} closeDelay={150}>
          <Tooltip>
            <TooltipTrigger data-testid="provider-trigger" render={<Button variant="secondary" />}>
              From provider
            </TooltipTrigger>
            <TooltipContent data-testid="provider-content">Provider delay</TooltipContent>
          </Tooltip>
          <Tooltip delay={0} closeDelay={0}>
            <TooltipTrigger
              data-testid="provider-own-trigger"
              render={<Button variant="secondary" />}
            >
              Own props
            </TooltipTrigger>
            <TooltipContent data-testid="provider-own-content">Own delay</TooltipContent>
          </Tooltip>
          <TooltipProvider delay={300}>
            <Tooltip>
              <TooltipTrigger data-testid="nested-trigger" render={<Button variant="secondary" />}>
                Nested
              </TooltipTrigger>
              <TooltipContent data-testid="nested-content">Nested provider</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </TooltipProvider>
      </section>

      <section aria-label="Names" className="flex flex-wrap items-center gap-4">
        <Tooltip type="label">
          <TooltipTrigger
            data-testid="label-trigger"
            render={<Button size="icon" variant="secondary" />}
          >
            <Icon icon={SettingsIcon} />
          </TooltipTrigger>
          <TooltipContent data-testid="label-content">Settings</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            data-testid="named-trigger"
            render={<Button size="icon" variant="secondary" aria-label="Settings" />}
          >
            <Icon icon={SettingsIcon} />
          </TooltipTrigger>
          <TooltipContent data-testid="named-content">Settings</TooltipContent>
        </Tooltip>
        <Tooltip type="label">
          <TooltipTrigger
            data-testid="named-label-trigger"
            render={<Button size="icon" variant="secondary" aria-label="Settings" />}
          >
            <Icon icon={SettingsIcon} />
          </TooltipTrigger>
          <TooltipContent data-testid="named-label-content">Settings</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger data-testid="text-trigger" render={<Button variant="secondary" />}>
            Delete
          </TooltipTrigger>
          <TooltipContent data-testid="text-content">Removes the draft for good</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            data-testid="blocked-trigger"
            render={<Button disabled focusableWhenDisabled />}
          >
            Publish
          </TooltipTrigger>
          <TooltipContent data-testid="blocked-content">Add a title to publish</TooltipContent>
        </Tooltip>
      </section>

      <section aria-label="Toolbar" className="flex flex-wrap items-center gap-4">
        <ButtonGroup aria-label="Formatting">
          {[
            ["bold", "Bold", TextBoldIcon],
            ["italic", "Italic", TextItalicIcon],
            ["settings", "Settings", SettingsIcon],
          ].map(([id, label, icon]) => (
            <Tooltip key={id as string} type="label">
              <TooltipTrigger
                data-testid={`bar-${id as string}-trigger`}
                render={<Button size="icon" variant="secondary" />}
              >
                <Icon icon={icon as typeof SettingsIcon} />
              </TooltipTrigger>
              <TooltipContent data-testid={`bar-${id as string}-content`}>
                {label as string}
              </TooltipContent>
            </Tooltip>
          ))}
        </ButtonGroup>
        <Shortcuts />
      </section>

      <section aria-label="Touch" className="flex flex-wrap items-center gap-4">
        <Tooltip toggleable type="label">
          <TooltipTrigger
            data-testid="toggle-trigger"
            render={<Button size="icon" variant="ghost" />}
          >
            <Icon icon={SettingsIcon} />
          </TooltipTrigger>
          <TooltipContent data-testid="toggle-content">Info tip</TooltipContent>
        </Tooltip>
        <Tooltip
          open={open}
          onOpenChange={(next, details) => {
            setOpen(next);
            setEvents((list) => [...list, `${next ? "open" : "close"}:${details.reason}`]);
          }}
        >
          <TooltipTrigger data-testid="controlled-trigger" render={<Button variant="secondary" />}>
            Controlled
          </TooltipTrigger>
          <TooltipContent data-testid="controlled-content">Controlled tip</TooltipContent>
        </Tooltip>
        <span data-testid="controlled-state">{String(open)}</span>
        <span data-testid="controlled-events">{events.join(",")}</span>
      </section>

      <section aria-label="Dialog" className="flex flex-wrap items-center gap-4">
        <Dialog>
          <DialogTrigger data-testid="dialog-trigger">Open dialog</DialogTrigger>
          <DialogBackdrop />
          <DialogContent data-testid="dialog">
            <DialogTitle>Dialog with a tooltip</DialogTitle>
            <Tooltip>
              <TooltipTrigger
                data-testid="dialog-tip-trigger"
                render={<Button variant="secondary" />}
              >
                In dialog
              </TooltipTrigger>
              <TooltipContent data-testid="dialog-tip-content">Tip in dialog</TooltipContent>
            </Tooltip>
            <DialogClose>Done</DialogClose>
          </DialogContent>
        </Dialog>
      </section>

      <section aria-label="Sides" className="grid grid-cols-3 gap-x-24 gap-y-16 py-16 ps-40">
        {SIDES.map((side) => (
          <Tooltip key={side}>
            <TooltipTrigger
              data-testid={`side-${side}-trigger`}
              render={<Button variant="secondary" />}
            >
              {side}
            </TooltipTrigger>
            <TooltipContent side={side} data-testid={`side-${side}-content`}>
              {side} tip
            </TooltipContent>
          </Tooltip>
        ))}
      </section>

      <section aria-label="Aligns" className="flex flex-wrap gap-6 py-16">
        {ALIGNS.map((align) => (
          <Tooltip key={align}>
            <TooltipTrigger
              data-testid={`align-${align}-trigger`}
              render={<Button variant="secondary" className="w-48" />}
            >
              align {align}
            </TooltipTrigger>
            <TooltipContent side="bottom" align={align} data-testid={`align-${align}-content`}>
              Align {align}
            </TooltipContent>
          </Tooltip>
        ))}
      </section>

      <section aria-label="Arrows" className="grid grid-cols-3 gap-x-24 gap-y-16 py-16 ps-40">
        {SIDES.map((side) => (
          <Tooltip key={side}>
            <TooltipTrigger
              data-testid={`arrow-${side}-trigger`}
              render={<Button variant="secondary" />}
            >
              arrow {side}
            </TooltipTrigger>
            <TooltipContent arrow side={side} data-testid={`arrow-${side}-content`}>
              Arrow {side}
            </TooltipContent>
          </Tooltip>
        ))}
        {ALIGNS.map((align) => (
          <Tooltip key={align}>
            <TooltipTrigger
              data-testid={`arrow-align-${align}-trigger`}
              render={<Button variant="secondary" className="w-48" />}
            >
              arrow align {align}
            </TooltipTrigger>
            <TooltipContent
              arrow
              side="bottom"
              align={align}
              data-testid={`arrow-align-${align}-content`}
            >
              Arrow align {align}
            </TooltipContent>
          </Tooltip>
        ))}
      </section>

      <section aria-label="Look" className="flex flex-wrap items-center gap-6 py-8">
        <Tooltip>
          <TooltipTrigger data-testid="one-line-trigger" render={<Button variant="secondary" />}>
            One line
          </TooltipTrigger>
          <TooltipContent data-testid="one-line-content" side="bottom">
            Add to library
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger data-testid="long-trigger" render={<Button variant="secondary" />}>
            Long
          </TooltipTrigger>
          <TooltipContent data-testid="long-content" side="bottom">
            Your plan includes 15 GB, shared by every file you keep and every file in the trash.
            Files in the trash are removed after 30 days.
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger data-testid="arabic-trigger" render={<Button variant="secondary" />}>
            <span lang="ar">عربي</span>
          </TooltipTrigger>
          <TooltipContent data-testid="arabic-content" side="bottom" lang="ar">
            يمكن لأي شخص لديه الرابط أن يطّلع عليه، وتبقى الملفات في سلة المحذوفات ثلاثين يومًا
          </TooltipContent>
        </Tooltip>
      </section>

      <Tooltip>
        <TooltipTrigger
          data-testid="edge-arrow-trigger"
          className="fixed start-40 top-1 z-10 h-8 rounded border bg-background px-2 text-sm"
        >
          Top edge, arrow
        </TooltipTrigger>
        <TooltipContent data-testid="edge-arrow-content" arrow>
          Flips below
        </TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger
          data-testid="edge-top-trigger"
          className="fixed start-2 top-1 z-10 h-8 rounded border bg-background px-2 text-sm"
        >
          Top edge
        </TooltipTrigger>
        <TooltipContent data-testid="edge-top-content">Flips below</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger
          data-testid="edge-bottom-trigger"
          className="fixed start-2 bottom-1 z-10 h-8 rounded border bg-background px-2 text-sm"
        >
          Bottom edge
        </TooltipTrigger>
        <TooltipContent data-testid="edge-bottom-content" side="bottom">
          Flips above
        </TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger
          data-testid="edge-start-trigger"
          className="fixed start-0 top-1/2 z-10 h-8 rounded border bg-background px-2 text-sm"
        >
          Start edge
        </TooltipTrigger>
        <TooltipContent data-testid="edge-start-content" side="inline-start">
          Flips to the other side
        </TooltipContent>
      </Tooltip>
    </main>
  );
}
