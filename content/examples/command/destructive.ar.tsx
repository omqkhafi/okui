"use client";

import { Copy01Icon, Delete02Icon, PencilEdit01Icon } from "@hugeicons/core-free-icons";

import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandList,
  CommandSeparator,
} from "@/components/okui/command";
import { Icon } from "@/components/okui/icon";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `destructive` makes a command red and marks it `data-agent-confirm`, so an agent that drives the
// page asks a person before it presses a command that cannot be undone. Put it last, after a
// separator.
export default function CommandDestructiveExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Command
      className="max-w-md"
      onAction={outcome} // @outcome
    >
      <CommandInput placeholder="ابحث في الإجراءات…" />
      <CommandList>
        <CommandGroup>
          <CommandItem value="rename">
            <CommandItemIcon>
              <Icon icon={PencilEdit01Icon} />
            </CommandItemIcon>
            إعادة تسمية المشروع
          </CommandItem>
          <CommandItem value="duplicate">
            <CommandItemIcon>
              <Icon icon={Copy01Icon} />
            </CommandItemIcon>
            تكرار المشروع
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup>
          <CommandItem value="delete" destructive>
            <CommandItemIcon>
              <Icon icon={Delete02Icon} />
            </CommandItemIcon>
            حذف المشروع
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
