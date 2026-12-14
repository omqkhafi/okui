"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";
import { BellIcon } from "@/lib/okui/icons/bell";
import { HelpCircleIcon } from "@/lib/okui/icons/help-circle";
import { SettingsIcon } from "@/lib/okui/icons/settings";

const ACTIONS = [
  { label: "الإشعارات", icon: BellIcon, shows: "لديك 3 إشعارات جديدة." },
  { label: "المساعدة", icon: HelpCircleIcon, shows: "ابحث في الأدلة أو اطرح سؤالًا." },
  { label: "الإعدادات", icon: SettingsIcon, shows: "اختر لغتك ومظهرك." },
];

export default function ButtonIconTooltipExample() {
  const [open, setOpen] = useState("اختر أيقونة من الأعلى.");

  return (
    <div className="w-full max-w-sm rounded-(--ok-radius-surface) bg-card p-3 shadow-md">
      <div className="flex items-center justify-between gap-2">
        <p className="ps-1 text-sm font-medium">استوديو التصميم</p>
        <div className="flex gap-1">
          {ACTIONS.map(({ label, icon, shows }) => (
            <Tooltip key={label}>
              <TooltipTrigger
                render={
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={label}
                    onClick={() => setOpen(shows)}
                  />
                }
              >
                <Icon icon={icon} />
              </TooltipTrigger>
              <TooltipContent>{label}</TooltipContent>
            </Tooltip>
          ))}
        </div>
      </div>
      <p
        role="status"
        className="mt-3 rounded-(--ok-radius-control) bg-muted/50 px-3 py-6 text-center text-sm"
      >
        {open}
      </p>
    </div>
  );
}
