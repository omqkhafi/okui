"use client";

import { Clock01Icon, File01Icon, Folder01Icon, Image01Icon } from "@hugeicons/core-free-icons";

import { Command, CommandEmpty, CommandInput, CommandList } from "@/components/okui/command";
import type { CommandListData } from "@/components/okui/command";
import { useOutcome } from "@/docs/outcome"; // @outcome

const files: CommandListData = [
  { value: "roadmap", label: "Roadmap.pdf", icon: File01Icon },
  { value: "budget", label: "Budget.xlsx", icon: File01Icon },
  { value: "photos", label: "Photos", icon: Folder01Icon },
  { value: "logo", label: "Logo.png", icon: Image01Icon },
  { value: "notes", label: "Meeting notes", icon: File01Icon },
  { value: "archive", label: "Archive", icon: Folder01Icon },
];

// `emptyItems` shows other commands, such as recent ones, on the first page while the search is
// empty. As soon as someone types, the whole of `items` is searched.
const recent: CommandListData = [
  {
    type: "group",
    label: "Recent",
    items: [
      { value: "budget", label: "Budget.xlsx", icon: Clock01Icon },
      { value: "roadmap", label: "Roadmap.pdf", icon: Clock01Icon },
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
      <CommandInput placeholder="Search files…" />
      <CommandEmpty />
      <CommandList />
    </Command>
  );
}
