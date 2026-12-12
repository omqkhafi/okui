"use client";

import { useState } from "react";

import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";

// The height animates from zero to the measured content. onOpenChangeComplete runs after the
// animation has finished, so a follow-up (a scroll, a focus) can wait for the final size.
export default function CollapsibleAnimationExample() {
  const [status, setStatus] = useState("Waiting");

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Collapsible
        variant="outline"
        onOpenChange={() => setStatus("Animating…")}
        onOpenChangeComplete={(open) => setStatus(open ? "Finished opening" : "Finished closing")}
      >
        <CollapsibleTrigger>Version 2.4</CollapsibleTrigger>
        <CollapsiblePanel>
          <ul className="flex list-disc flex-col gap-1 ps-4">
            <li>Search matches file contents.</li>
            <li>Shared links remember their folder.</li>
            <li>Uploads resume after a dropped connection.</li>
          </ul>
        </CollapsiblePanel>
      </Collapsible>
      <p role="status" className="text-xs text-muted-foreground">
        {status}
      </p>
    </div>
  );
}
