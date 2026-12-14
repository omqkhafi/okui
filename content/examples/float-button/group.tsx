import { FloatGroup } from "@/components/okui/float";
import { FloatButton } from "@/components/okui/float-button";
import { Icon } from "@/components/okui/icon";
import { ScrollArea } from "@/components/okui/scroll-area";
import { AddIcon } from "@/lib/okui/icons/add";
import { EditIcon } from "@/lib/okui/icons/edit";
import { ShareIcon } from "@/lib/okui/icons/share";

const NOTES = [
  "Trip checklist",
  "Meeting notes",
  "Books to read",
  "Grocery list",
  "Workout plan",
  "Project ideas",
  "Movie night",
];

export default function ButtonFloatGroupExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface-lg) bg-card shadow-md">
      <ScrollArea label="Shared notes" className="h-full">
        <ul className="flex flex-col gap-2 p-4 pb-20 text-sm">
          {NOTES.map((note) => (
            <li key={note} className="rounded-(--ok-radius-control) bg-muted/50 px-3 py-2">
              {note}
            </li>
          ))}
        </ul>
      </ScrollArea>
      <FloatGroup anchor="container" aria-label="Note actions">
        <FloatButton aria-label="Add">
          <Icon icon={AddIcon} />
        </FloatButton>
        <FloatButton size="icon-lg" variant="secondary" aria-label="Edit">
          <Icon icon={EditIcon} />
        </FloatButton>
        <FloatButton size="icon-lg" variant="secondary" aria-label="Share">
          <Icon icon={ShareIcon} />
        </FloatButton>
      </FloatGroup>
    </div>
  );
}
