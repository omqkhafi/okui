"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { SkeletonRegion } from "@/components/okui/skeleton-region";

// `delay` keeps the placeholder invisible for that many milliseconds. A load that ends before it
// never shows a block at all; a longer one shows it. The status is in the page from the start.
export default function SkeletonDelayExample() {
  const [loading, setLoading] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const load = (milliseconds: number) => {
    clearTimeout(timer.current);
    setLoading(true);
    timer.current = setTimeout(() => setLoading(false), milliseconds);
  };

  React.useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex gap-2">
        <Button size="sm" variant="secondary" disabled={loading} onClick={() => load(200)}>
          Quick load
        </Button>
        <Button size="sm" variant="secondary" disabled={loading} onClick={() => load(1800)}>
          Slow load
        </Button>
      </div>
      <SkeletonRegion lines={2} delay={400} loading={loading} label="Loading the report">
        <p className="text-sm text-muted-foreground">
          The report is ready: 12 orders were shipped today.
        </p>
      </SkeletonRegion>
    </div>
  );
}
