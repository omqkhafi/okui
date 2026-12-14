"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Skeleton } from "@/components/okui/skeleton";

// The loading region: the container is `aria-busy`, the skeletons inside are hidden, and one
// status element says it once. The status stays in the DOM and its text changes with the state.
export default function SkeletonRegionExample() {
  const [loading, setLoading] = React.useState(true);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Button
        size="sm"
        variant="secondary"
        className="self-start"
        onClick={() => setLoading((v) => !v)}
      >
        {loading ? "Finish loading" : "Load again"}
      </Button>
      <section aria-busy={loading} aria-labelledby="region-title" className="flex flex-col gap-2">
        <h3 id="region-title" className="text-sm font-medium">
          Recent activity
        </h3>
        <p role="status" className="sr-only">
          {loading ? "Loading recent activity" : "Recent activity loaded"}
        </p>
        {loading ? (
          <>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-2/3" />
          </>
        ) : (
          <p className="text-sm text-muted-foreground">Three tasks were finished today.</p>
        )}
      </section>
    </div>
  );
}
