"use client";

import { useState } from "react";

import { Icon } from "@/components/okui/icon";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/okui/menu";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Toaster, useToaster } from "@/components/okui/toast";
import {
  Toolbar,
  ToolbarButton,
  ToolbarInput,
  ToolbarLink,
  ToolbarSeparator,
} from "@/components/okui/toolbar";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { ShareIcon } from "@/lib/okui/icons/share";
import { useOutcome } from "@/docs/outcome"; // @outcome

const TEXT = "انتقل الإطلاق إلى الخميس. أبلغ فريق التصميم قبل المراجعة.";
const ZOOM: Record<string, string> = { "50": "text-xs", "100": "text-base", "200": "text-2xl" };

// A menu, a select, a field and a link join the same tab stop. Down opens the menu and the select
// while Left and Right keep moving; in the field the arrows move the caret, and leave it only from
// the edge they point to. A trigger passed to `render` gets the Button look; `plain` keeps a
// SelectTrigger as it is.
export default function ToolbarControlsExample() {
  const outcome = useOutcome(); // @outcome
  const [zoom, setZoom] = useState("100");
  const [find, setFind] = useState("");
  const toaster = useToaster();
  const say = (message: string) => {
    outcome(message); // @outcome
    toaster.success(message);
  };
  const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = find ? TEXT.split(new RegExp(`(${escaped})`, "i")) : [TEXT];

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <Toolbar aria-label="المستند" overflow="scroll" className="w-full">
        <Menu onAction={(value) => say(value === "email" ? "أُرسل بالبريد" : "نُسخ الرابط")}>
          <ToolbarButton render={<MenuTrigger />}>
            <Icon icon={ShareIcon} data-icon="inline-start" />
            مشاركة
            <Icon icon={ChevronDownIcon} data-icon="inline-end" />
          </ToolbarButton>
          <MenuContent>
            <MenuItem value="email">البريد الإلكتروني</MenuItem>
            <MenuItem value="link">نسخ الرابط</MenuItem>
          </MenuContent>
        </Menu>
        <ToolbarButton icon aria-label="نسخ" onClick={() => say("تم النسخ")}>
          <Icon icon={CopyIcon} />
        </ToolbarButton>
        <ToolbarSeparator />
        <Select size="default" value={zoom} onValueChange={(value) => setZoom(String(value))}>
          <ToolbarButton plain render={<SelectTrigger className="w-28" aria-label="التكبير" />} />
          <SelectContent>
            <SelectItem value="50">50%</SelectItem>
            <SelectItem value="100">100%</SelectItem>
            <SelectItem value="200">200%</SelectItem>
          </SelectContent>
        </Select>
        <ToolbarSeparator />
        <ToolbarInput
          aria-label="بحث"
          placeholder="بحث"
          value={find}
          onChange={(event) => setFind(event.target.value)}
          className="w-36"
        />
        <ToolbarLink href="#history" className="ms-auto">
          السجل
        </ToolbarLink>
      </Toolbar>
      <div className="min-h-32 rounded-(--ok-radius-surface) bg-card p-4 shadow-md">
        <p className={ZOOM[zoom]}>
          {parts.map((part, index) =>
            index % 2 ? (
              <mark key={index} className="bg-warning/30 text-foreground">
                {part}
              </mark>
            ) : (
              part
            ),
          )}
        </p>
      </div>
      <Toaster toaster={toaster} />
    </div>
  );
}
