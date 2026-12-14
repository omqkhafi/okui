import { FloatButton } from "@/components/okui/float-button";
import { Icon } from "@/components/okui/icon";
import { ScrollArea } from "@/components/okui/scroll-area";
import { AddIcon } from "@/lib/okui/icons/add";
import { ImageIcon } from "@/lib/okui/icons/image";
import { MicIcon } from "@/lib/okui/icons/mic";
import { StickyNoteIcon } from "@/lib/okui/icons/sticky-note";

const NOTES = [
  "Trip checklist",
  "Meeting notes",
  "Books to read",
  "Grocery list",
  "Workout plan",
  "Project ideas",
  "Movie night",
];

// `hideLabels` keeps the icons alone, and each label is the name of its button.
export default function ButtonFloatIconsOnlyExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface-lg) bg-card shadow-md">
      <ScrollArea label="Notebook" className="h-full">
        <ul className="flex flex-col gap-2 p-4 pb-20 text-sm">
          {NOTES.map((note) => (
            <li key={note} className="rounded-(--ok-radius-control) bg-muted/50 px-3 py-2">
              {note}
            </li>
          ))}
        </ul>
      </ScrollArea>
      <FloatButton
        anchor="container"
        position="bottom-start"
        direction="end"
        hideLabels
        defaultOpen
        aria-label="Create"
        items={[
          { value: "note", label: "Note", icon: StickyNoteIcon },
          { value: "photo", label: "Photo", icon: ImageIcon },
          { value: "voice", label: "Voice memo", icon: MicIcon },
        ]}
      >
        <Icon icon={AddIcon} />
      </FloatButton>
    </div>
  );
}
