"use client";

import {
  Command,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/okui/command";
import { Kbd } from "@/components/okui/kbd";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `CommandFooter` شريط تحت القائمة وخارجها، فيبقى ظاهرًا والقائمة تتمرّر. هنا يذكر المفاتيح مرسومةً
// بـ`Kbd` لمنصة القارئ. والكلمات للعين: أما الحوار فينطقها بـ`description`.
export default function CommandFooterExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Command
      className="max-w-md"
      onAction={outcome} // @outcome
    >
      <CommandInput placeholder="ابحث في التوثيق…" />
      <CommandEmpty />
      <CommandList>
        <CommandGroup>
          <CommandGroupLabel>الأدلة</CommandGroupLabel>
          <CommandItem value="installation">التثبيت</CommandItem>
          <CommandItem value="styling">التنسيق</CommandItem>
          <CommandItem value="composition">التركيب</CommandItem>
        </CommandGroup>
      </CommandList>
      <CommandFooter aria-hidden="true">
        <span className="inline-flex items-center gap-1.5">
          <Kbd keys="ArrowUp" size="sm" variant="soft" decorative />
          <Kbd keys="ArrowDown" size="sm" variant="soft" decorative />
          تنقّل
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Kbd keys="Enter" size="sm" variant="soft" decorative />
          فتح
        </span>
        <span className="ms-auto inline-flex items-center gap-1.5">
          <Kbd keys="mod+k" size="sm" variant="soft" decorative />
          تبديل
        </span>
      </CommandFooter>
    </Command>
  );
}
