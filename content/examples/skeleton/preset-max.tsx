import type { CSSProperties } from "react";

import { Skeleton } from "@/components/okui/skeleton";

// At the `max` radius a control is fully round, and a skeleton the size of one follows it.
export default function SkeletonPresetMaxExample() {
  return (
    <div
      data-ok-shape="rounded"
      style={{ "--ok-radius": "1.5rem" } as CSSProperties}
      className="flex items-center gap-4"
    >
      <Skeleton className="h-(--ok-control-md) w-40" />
      <Skeleton className="size-(--ok-control-md)" />
    </div>
  );
}
