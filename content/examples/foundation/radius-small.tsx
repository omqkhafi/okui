import type { CSSProperties } from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Input } from "@/components/okui/input";

// --ok-radius is 0.375rem. It sits on an element that also carries data-ok-shape, so the radii
// derived from it are worked out again here.
export default function FoundationSmallRadiusExample() {
  return (
    <div
      data-ok-shape="rounded"
      style={{ "--ok-radius": "0.375rem" } as CSSProperties}
      className="flex w-full max-w-sm flex-col gap-4"
    >
      <Input fullWidth aria-label="Search" placeholder="Search" />
      <div className="flex flex-wrap items-center gap-2">
        <Button>Save</Button>
        <Button variant="outline">Cancel</Button>
        <Badge variant="success">Paid</Badge>
      </div>
    </div>
  );
}
