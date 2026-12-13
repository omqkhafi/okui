"use client";

import { Command, CommandEmpty, CommandInput, CommandList } from "@/components/okui/command";
import type { CommandListData } from "@/components/okui/command";
import { ClockIcon } from "@/lib/okui/icons/clock";
import { FileIcon } from "@/lib/okui/icons/file";
import { FolderIcon } from "@/lib/okui/icons/folder";
import { ImageIcon } from "@/lib/okui/icons/image";
import { useOutcome } from "@/docs/outcome"; // @outcome

const files: CommandListData = [
  { value: "roadmap", label: "خارطة الطريق.pdf", icon: FileIcon },
  { value: "budget", label: "الميزانية.xlsx", icon: FileIcon },
  { value: "photos", label: "الصور", icon: FolderIcon },
  { value: "logo", label: "الشعار.png", icon: ImageIcon },
  { value: "notes", label: "ملاحظات الاجتماع", icon: FileIcon },
  { value: "archive", label: "الأرشيف", icon: FolderIcon },
];

// `emptyItems` shows other commands, such as recent ones, on the first page while the search is
// empty. As soon as someone types, the whole of `items` is searched.
const recent: CommandListData = [
  {
    type: "group",
    label: "الأخيرة",
    items: [
      { value: "budget", label: "الميزانية.xlsx", icon: ClockIcon },
      { value: "roadmap", label: "خارطة الطريق.pdf", icon: ClockIcon },
    ],
  },
];

export default function CommandRecentExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Command
      className="max-w-md"
      items={files}
      emptyItems={recent}
      onAction={outcome} // @outcome
    >
      <CommandInput placeholder="ابحث في الملفات…" />
      <CommandEmpty />
      <CommandList />
    </Command>
  );
}
