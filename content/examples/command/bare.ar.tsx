"use client";

import { Button } from "@/components/okui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/okui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/okui/popover";
import { useOutcome } from "@/docs/outcome"; // @outcome

// الأمر الموضوع داخل سطح هو سطحٌ أصلًا، كالنافذة المنبثقة، يأخذ `surface="bare"`: بلا تعبئة ولا حافة
// ولا ظلّ، فيكون ظلّ النافذة المنبثقة هو الظلّ الوحيد في الطبقة.
export default function CommandBareExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>اختر لغة</PopoverTrigger>
      <PopoverContent className="w-64 gap-0 p-0">
        <Command
          surface="bare"
          onAction={outcome} // @outcome
        >
          <CommandInput placeholder="ابحث عن لغة…" />
          <CommandEmpty />
          <CommandList>
            <CommandItem value="arabic">العربية</CommandItem>
            <CommandItem value="english">الإنجليزية</CommandItem>
            <CommandItem value="french">الفرنسية</CommandItem>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
