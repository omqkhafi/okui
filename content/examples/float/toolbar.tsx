import { Button } from "@/components/okui/button";
import { Float } from "@/components/okui/float";
import { Icon } from "@/components/okui/icon";
import { Separator } from "@/components/okui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { TextBoldIcon } from "@/lib/okui/icons/text-bold";
import { TextItalicIcon } from "@/lib/okui/icons/text-italic";
import { TextUnderlineIcon } from "@/lib/okui/icons/text-underline";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A floating toolbar: one place for the tools that act on the page under it.
export default function FloatToolbarExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div className="flex flex-col gap-3 p-4">
        <div className="h-3 w-1/3 rounded-full bg-muted" />
        <div className="h-2 w-full rounded-full bg-muted" />
        <div className="h-2 w-5/6 rounded-full bg-muted" />
        <div className="h-2 w-2/3 rounded-full bg-muted" />
      </div>
      <Float anchor="container" position="bottom-center" role="toolbar" aria-label="Format">
        <div className="flex items-center gap-2 rounded-(--ok-radius-surface) border border-border bg-card p-1.5 shadow-lg">
          <ToggleGroup
            onValueChange={outcome} // @outcome
            multiple
            spacing={0}
            size="sm"
            aria-label="Text formatting"
          >
            <ToggleGroupItem value="bold" aria-label="Bold">
              <Icon icon={TextBoldIcon} />
            </ToggleGroupItem>
            <ToggleGroupItem value="italic" aria-label="Italic">
              <Icon icon={TextItalicIcon} />
            </ToggleGroupItem>
            <ToggleGroupItem value="underline" aria-label="Underline">
              <Icon icon={TextUnderlineIcon} />
            </ToggleGroupItem>
          </ToggleGroup>
          <Separator orientation="vertical" className="h-5" />
          <Button size="sm">Done</Button>
        </div>
      </Float>
    </div>
  );
}
