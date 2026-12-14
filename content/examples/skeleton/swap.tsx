"use client";

import * as React from "react";

import { Avatar } from "@/components/okui/avatar";
import { Button } from "@/components/okui/button";
import { SkeletonRegion } from "@/components/okui/skeleton-region";

// A SkeletonRegion shows the placeholder while `loading`. When it turns false the placeholder
// fades out, the content fades in and rises a little, and the height eases to the content's. The
// region is `aria-busy` and one status says Loading and then Done.
export default function SkeletonSwapExample() {
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Button
        size="sm"
        variant="secondary"
        className="self-start"
        disabled={loading}
        onClick={() => setLoading(true)}
      >
        Reload
      </Button>
      <SkeletonRegion avatar lines={3} loading={loading} label="Loading the summary">
        <div className="flex items-start gap-3">
          <Avatar name="Emma Clarke" size="lg" />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="text-sm font-medium">Quarterly launch</span>
            <p className="text-sm text-muted-foreground">
              Emma shared the final interaction pass. Three files are ready for review, and the
              notes are in the thread.
            </p>
          </div>
        </div>
      </SkeletonRegion>
    </div>
  );
}
