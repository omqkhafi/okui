import type { CSSProperties } from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Checkbox } from "@/components/okui/checkbox";
import { useOutcome } from "@/docs/outcome"; // @outcome

// At the `max` radius the badge and the button are fully round, and the check stays square enough
// to be told from a radio.
export default function BadgeShapeMaxExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div
      data-ok-shape="rounded"
      style={{ "--ok-radius": "1.5rem" } as CSSProperties}
      className="flex flex-wrap items-center gap-3"
    >
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="secondary">Outline</Badge>
      <Badge variant="success">Success</Badge>
      <Button size="sm">Button</Button>
      <Checkbox
        onCheckedChange={outcome} // @outcome
        aria-label="Checkbox"
        defaultChecked
      />
    </div>
  );
}
