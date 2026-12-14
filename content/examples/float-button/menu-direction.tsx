import {
  FloatButtonMenu,
  FloatButtonMenuContent,
  FloatButtonMenuItem,
  FloatButtonMenuTrigger,
} from "@/components/okui/float-button";
import { Icon } from "@/components/okui/icon";
import { AddIcon } from "@/lib/okui/icons/add";
import { ImageIcon } from "@/lib/okui/icons/image";
import { MicIcon } from "@/lib/okui/icons/mic";
import { StickyNoteIcon } from "@/lib/okui/icons/sticky-note";

const NOTES = ["Trip checklist", "Meeting notes", "Books to read"];

export default function ButtonFloatMenuDirectionExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface-lg) bg-card shadow-md">
      <ul className="flex flex-col gap-2 p-4 text-sm">
        {NOTES.map((note) => (
          <li key={note} className="rounded-(--ok-radius-control) bg-muted/50 px-3 py-2">
            {note}
          </li>
        ))}
      </ul>
      <FloatButtonMenu
        anchor="container"
        position="bottom-start"
        direction="end"
        defaultOpen
        aria-label="Create"
      >
        <FloatButtonMenuTrigger aria-label="Create">
          <Icon icon={AddIcon} />
        </FloatButtonMenuTrigger>
        <FloatButtonMenuContent>
          <FloatButtonMenuItem aria-label="Note">
            <Icon icon={StickyNoteIcon} />
          </FloatButtonMenuItem>
          <FloatButtonMenuItem aria-label="Photo">
            <Icon icon={ImageIcon} />
          </FloatButtonMenuItem>
          <FloatButtonMenuItem aria-label="Voice memo">
            <Icon icon={MicIcon} />
          </FloatButtonMenuItem>
        </FloatButtonMenuContent>
      </FloatButtonMenu>
    </div>
  );
}
