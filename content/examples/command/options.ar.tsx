"use client";

import { Command, CommandInput, CommandItem, CommandList } from "@/components/okui/command";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `autoHighlight={false}` leaves nothing highlighted until an arrow key or the pointer, so Enter
// runs nothing by accident. `loop={false}` stops the arrow keys at the first and last command
// instead of wrapping around.
export default function CommandOptionsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Command
      className="max-w-md"
      autoHighlight={false}
      loop={false}
      onAction={outcome} // @outcome
    >
      <CommandInput placeholder="ابحث في أوامر التحرير…" />
      <CommandList>
        <CommandItem value="copy">نسخ</CommandItem>
        <CommandItem value="cut">قص</CommandItem>
        <CommandItem value="paste">لصق</CommandItem>
        <CommandItem value="select-all">تحديد الكل</CommandItem>
      </CommandList>
    </Command>
  );
}
