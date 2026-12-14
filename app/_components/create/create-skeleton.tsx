// SPDX-License-Identifier: Apache-2.0

// What stands where the preview will be: a screen of a product as blocks, and the bar of the frame
// above it. All of it is hidden from assistive technology.
import { Skeleton, SkeletonText } from "@/components/okui/skeleton";

/** A screen while its chunk is on the way: a heading, three figures, a chart and some rows. */
export function SceneSkeleton() {
  return (
    <div aria-hidden="true" className="create-loading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
        <Skeleton className="h-(--ok-control-md) w-32" />
      </div>
      <div className="create-loading-figures">
        {[0, 1, 2].map((figure) => (
          <div key={figure} className="create-loading-card">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        ))}
      </div>
      <div className="create-loading-card">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-56 w-full" />
      </div>
      <div className="create-loading-card">
        <SkeletonText lines={6} />
      </div>
    </div>
  );
}

/** The whole frame before the address is read: its bar, then the screen. */
export function FrameSkeleton() {
  return (
    <div aria-hidden="true" className="create-skeleton">
      <div className="create-frame-bar">
        <Skeleton className="h-(--ok-control-sm) w-80 max-w-full" />
        <Skeleton className="h-(--ok-control-sm) w-44" />
      </div>
      <SceneSkeleton />
    </div>
  );
}
