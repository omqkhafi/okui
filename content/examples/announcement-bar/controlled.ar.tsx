import * as React from "react";

import { Button } from "@/components/okui/button";
import { AnnouncementBar } from "@/components/okui/announcement-bar";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Hold `open` in your own state. A stored dismissal is ignored while the bar is controlled.
export default function AnnouncementBarControlledExample() {
  const outcome = useOutcome(); // @outcome
  const [open, setOpen] = React.useState(true);
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="overflow-hidden rounded-(--ok-radius-surface) border border-border">
        <AnnouncementBar
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            outcome(next); // @outcome
          }}
          tone="info"
          messages={[{ id: "news", message: "انتقل مركز المساعدة إلى مكان جديد." }]}
        />
      </div>
      <Button
        variant="secondary"
        onClick={() => setOpen((current) => !current)}
        className="self-start"
      >
        {open ? "إخفاء الشريط" : "إظهار الشريط"}
      </Button>
    </div>
  );
}
