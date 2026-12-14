"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Skeleton } from "@/components/okui/skeleton";
import { SkeletonRegion } from "@/components/okui/skeleton-region";

// `fallback` is a placeholder of your own, for a layout that is not lines and an avatar: here a
// media block, a title and a line. The region does the swap, the status and the height.
export default function SkeletonCustomExample() {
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
      <SkeletonRegion
        loading={loading}
        label="Loading the article"
        fallback={
          <div className="flex flex-col gap-3">
            <Skeleton className="aspect-video w-full rounded-(--ok-radius-surface)" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
          </div>
        }
      >
        <Card>
          <CardHeader>
            <CardTitle>Designing for slow connections</CardTitle>
            <CardDescription>A five minute read</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Show the shape of the page first, then let the content take its place.
          </CardContent>
        </Card>
      </SkeletonRegion>
    </div>
  );
}
