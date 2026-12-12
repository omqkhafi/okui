"use client";

import { Add01Icon, Image01Icon, Note01Icon } from "@hugeicons/core-free-icons";
import { useState } from "react";

import {
  FloatButtonMenu,
  FloatButtonMenuContent,
  FloatButtonMenuItem,
  FloatButtonMenuTrigger,
} from "@/components/okui/float-button";
import { Icon } from "@/components/okui/icon";

export default function ButtonFloatMenuScrimExample() {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div className="flex flex-col gap-3 p-4">
        <div className="h-3 w-1/3 rounded-full bg-muted" />
        <div className="h-2 w-full rounded-full bg-muted" />
        <div className="h-2 w-5/6 rounded-full bg-muted" />
        <div className="h-2 w-2/3 rounded-full bg-muted" />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 z-20 bg-background/70 transition-opacity duration-200 data-[open=false]:pointer-events-none data-[open=false]:opacity-0"
        data-open={open}
      />
      <FloatButtonMenu anchor="container" open={open} onOpenChange={setOpen} aria-label="إنشاء">
        <FloatButtonMenuTrigger aria-label="إنشاء">
          <Icon icon={Add01Icon} />
        </FloatButtonMenuTrigger>
        <FloatButtonMenuContent>
          <FloatButtonMenuItem size="lg">
            <Icon icon={Note01Icon} data-icon="inline-start" />
            ملاحظة جديدة
          </FloatButtonMenuItem>
          <FloatButtonMenuItem size="lg">
            <Icon icon={Image01Icon} data-icon="inline-start" />
            صورة جديدة
          </FloatButtonMenuItem>
        </FloatButtonMenuContent>
      </FloatButtonMenu>
    </div>
  );
}
