import type { CSSProperties } from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Card, CardContent } from "@/components/okui/card";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// --ok-radius is 1.5rem, the largest level: a control is fully round, while a card stops growing
// and stays a card.
export default function FoundationMaxRadiusExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div
      data-ok-shape="rounded"
      style={{ "--ok-radius": "1.5rem" } as CSSProperties}
      className="flex w-full max-w-sm flex-col gap-4"
    >
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="Search"
        placeholder="Search"
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button>Save</Button>
        <Button variant="secondary">Cancel</Button>
        <Badge variant="success">Paid</Badge>
      </div>
      <Card size="sm">
        <CardContent>Card</CardContent>
      </Card>
    </div>
  );
}
