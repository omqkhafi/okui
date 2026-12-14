"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Loader } from "@/components/okui/loader";

// One Loader for the region. The container is `aria-busy` while it loads, and the Loader is the
// one thing that announces it. `delay` keeps it from flashing on a quick load.
export default function LoaderRegionExample() {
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
      <section
        aria-busy={loading}
        aria-labelledby="loader-region-title"
        className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-(--ok-radius-surface) border border-border p-4"
      >
        <h3 id="loader-region-title" className="text-sm font-medium">
          Recent activity
        </h3>
        {loading ? (
          <Loader delay={200} label="Loading recent activity" />
        ) : (
          <p className="text-sm text-muted-foreground">Three tasks were finished today.</p>
        )}
      </section>
    </div>
  );
}
