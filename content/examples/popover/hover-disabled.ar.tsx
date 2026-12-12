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
        معاينات الروابط
      </label>
      <Popover trigger="hover" delay={200} disabled={!previews}>
        <PopoverTrigger dir="ltr" href="#hollis">
          @khalid
        </PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle className="text-sm">خالد المنصوري</PopoverTitle>
            <PopoverDescription>مهندس تصميم في فريق المدفوعات.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    </div>
  );
}
