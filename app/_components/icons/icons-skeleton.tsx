// SPDX-License-Identifier: Apache-2.0

// The page while the set is on its way: the groups of tiles and the panel as blocks of their shape,
// so the icons arrive where their places already are. All of it is hidden from assistive
// technology; the list says once that it loads.
import { Skeleton } from "@/components/okui/skeleton";

/** Tiles per group: enough to fill a tall screen at the widest row, as the first groups do. */
const GROUPS = [96, 24] as const;
const SIZES = [16, 24, 32, 48] as const;

export function IconsGridSkeleton() {
  return (
    <div aria-hidden="true" className="icons-skeleton">
      {GROUPS.map((count) => (
        <div key={count}>
          <div className="icons-skeleton-head">
            <Skeleton className="h-4 w-28" />
            <span className="icons-rule" />
            <Skeleton className="size-8" />
          </div>
          <div className="icons-skeleton-grid">
            {Array.from({ length: count }, (_, index) => (
              <div key={index} className="icons-skeleton-cell">
                <Skeleton className="icons-glyph" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function IconsPanelSkeleton() {
  return (
    <div aria-hidden="true" className="icons-details">
      <div className="icons-details-head">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-3.5 w-44" />
          <Skeleton className="h-3 w-36" />
        </div>
        <Skeleton className="size-8 shrink-0" />
      </div>
      <div className="icons-stage">
        <Skeleton className="icons-skeleton-stage" />
      </div>
      <div className="flex items-end justify-around py-2">
        {SIZES.map((pixels) => (
          <div key={pixels} className="flex flex-col items-center gap-1.5">
            <Skeleton style={{ inlineSize: pixels, blockSize: pixels }} />
            <Skeleton className="h-3 w-4" />
          </div>
        ))}
      </div>
      <div className="icons-code-group">
        <Skeleton size="sm" className="w-full" />
        <Skeleton className="h-36 w-full rounded-(--ok-radius-surface)" />
      </div>
      <div className="flex gap-2">
        <Skeleton size="sm" className="flex-1" />
        <Skeleton size="sm" className="flex-1" />
      </div>
    </div>
  );
}
