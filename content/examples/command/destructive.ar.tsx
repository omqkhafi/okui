"use client";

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
import { CopyIcon } from "@/lib/okui/icons/copy";
import { EditIcon } from "@/lib/okui/icons/edit";
import { TrashIcon } from "@/lib/okui/icons/trash";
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
              <Icon icon={EditIcon} />
            </CommandItemIcon>
            إعادة تسمية المشروع
          </CommandItem>
          <CommandItem value="duplicate">
            <CommandItemIcon>
              <Icon icon={CopyIcon} />
            </CommandItemIcon>
            تكرار المشروع
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup>
          <CommandItem value="delete" destructive>
            <CommandItemIcon>
              <Icon icon={TrashIcon} />
            </CommandItemIcon>
            حذف المشروع
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
