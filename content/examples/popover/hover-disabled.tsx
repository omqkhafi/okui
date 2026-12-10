"use client";

import * as React from "react";

import { Switch } from "@/components/okui/switch";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

// `disabled` stops the card from opening and leaves a plain link.
export default function PopoverHoverDisabledExample() {
  const [previews, setPreviews] = React.useState(true);
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <label className="flex items-center gap-2 text-sm">
        <Switch checked={previews} onCheckedChange={setPreviews} />
        Link previews
      </label>
      <Popover trigger="hover" delay={200} disabled={!previews}>
        <PopoverTrigger href="#hollis">@hollis</PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle className="text-sm">Hollis Grant</PopoverTitle>
            <PopoverDescription>Design engineer on the payments team.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    </div>
  );
}
