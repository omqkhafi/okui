import * as React from "react";

import { AnnouncementBar } from "@/components/okui/announcement-bar";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The countdown ticks on the second and goes away, with its label, when it reaches zero. A screen
// reader hears the label with the days, hours and minutes left, and only when a minute changes.
export default function AnnouncementBarCountdownExample() {
  const outcome = useOutcome(); // @outcome
  const [ends] = React.useState(() => Date.now() + 3 * 3_600_000 + 25 * 60_000 + 40_000);
  return (
    <div className="w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <AnnouncementBar
        onCountdownEnd={() => outcome("ended")} // @outcome
        tone="warning"
        variant="solid"
        messages={[
          {
            id: "sale",
            message: "تخفيضات خاطفة على الخطط السنوية.",
            countdown: { to: ends, label: "تنتهي بعد" },
            action: { label: "شاهد الخطط", href: "#plans" },
          },
        ]}
      />
    </div>
  );
}
