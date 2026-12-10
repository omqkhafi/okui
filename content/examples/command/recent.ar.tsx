"use client";

import { Clock01Icon, File01Icon, Folder01Icon, Image01Icon } from "@hugeicons/core-free-icons";

import { Command, CommandEmpty, CommandInput, CommandList } from "@/components/okui/command";
import type { CommandListData } from "@/components/okui/command";
import { useOutcome } from "@/docs/outcome"; // @outcome

const files: CommandListData = [
  { value: "roadmap", label: "خارطة الطريق.pdf", icon: File01Icon },
  { value: "budget", label: "الميزانية.xlsx", icon: File01Icon },
  { value: "photos", label: "الصور", icon: Folder01Icon },
  { value: "logo", label: "الشعار.png", icon: Image01Icon },
  { value: "notes", label: "ملاحظات الاجتماع", icon: File01Icon },
  { value: "archive", label: "الأرشيف", icon: Folder01Icon },
];

// `emptyItems` shows other commands, such as recent ones, on the first page while the search is
// empty. As soon as someone types, the whole of `items` is searched.
const recent: CommandListData = [
  {
    type: "group",
    label: "الأخيرة",
    items: [
      { value: "budget", label: "الميزانية.xlsx", icon: Clock01Icon },
      { value: "roadmap", label: "خارطة الطريق.pdf", icon: Clock01Icon },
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
