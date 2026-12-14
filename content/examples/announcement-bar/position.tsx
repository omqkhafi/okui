import * as React from "react";

import { Button } from "@/components/okui/button";
import { AnnouncementBar, type AnnouncementPosition } from "@/components/okui/announcement-bar";

const positions: AnnouncementPosition[] = ["static", "sticky", "fixed"];

// `static` scrolls away with the page, `sticky` stays at the edge of its scroll container, and
// `fixed` is pinned to the window and leaves a space of its own height, so the page never jumps. The
// transform on the outer box makes `fixed` pin to this box and not to the window of the docs.
export default function AnnouncementBarPositionExample() {
  const [position, setPosition] = React.useState<AnnouncementPosition>("sticky");
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {positions.map((name) => (
          <Button
            key={name}
            size="sm"
            variant={position === name ? "default" : "secondary"}
            aria-pressed={position === name}
            onClick={() => setPosition(name)}
          >
            {name}
          </Button>
        ))}
      </div>
      <div className="relative h-64 w-full transform-gpu overflow-hidden rounded-(--ok-radius-surface) border border-border">
        <div className="h-full overflow-y-auto">
          <AnnouncementBar
            position={position}
            tone="info"
            variant="solid"
            messages={[{ id: "position", message: "Scroll the page: this bar keeps its place." }]}
          />
          <div className="space-y-3 p-4 text-sm text-muted-foreground">
            {Array.from({ length: 12 }, (_, index) => (
              <p key={index}>A line of the page under the bar, long enough to scroll.</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
