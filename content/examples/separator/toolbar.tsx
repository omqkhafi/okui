import { Button } from "@/components/okui/button";
import { Separator } from "@/components/okui/separator";

// The line is as tall as the row: the row is as tall as its tallest item.
export default function SeparatorToolbarExample() {
  return (
    <div
      role="toolbar"
      aria-label="Edit"
      className="flex items-center gap-1 rounded-xl border border-border p-1"
    >
      <Button variant="ghost" size="sm">
        Cut
      </Button>
      <Button variant="ghost" size="sm">
        Copy
      </Button>
      <Button variant="ghost" size="sm">
        Paste
      </Button>
      <Separator orientation="vertical" className="mx-1" />
      <Button variant="ghost" size="sm">
        Undo
      </Button>
      <Button variant="ghost" size="sm">
        Redo
      </Button>
    </div>
  );
}
