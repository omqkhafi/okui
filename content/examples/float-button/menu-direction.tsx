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

export default function ButtonFloatMenuDirectionExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div className="flex flex-col gap-3 p-4">
        <div className="h-3 w-1/3 rounded-full bg-muted" />
        <div className="h-2 w-full rounded-full bg-muted" />
        <div className="h-2 w-5/6 rounded-full bg-muted" />
        <div className="h-2 w-2/3 rounded-full bg-muted" />
      </div>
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
