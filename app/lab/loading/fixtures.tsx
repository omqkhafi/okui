// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { Loader } from "@/components/okui/loader";
import { Skeleton } from "@/components/okui/skeleton";

// A loader that is mounted for `lives` ms and then removed, which is a load that ends quickly.
function Brief({ delay, lives, id }: { delay: number; lives: number; id: string }) {
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => setShown(false), lives);
    return () => clearTimeout(timer);
  }, [shown, lives]);
  return (
    <div className="flex items-center gap-3">
      <Button
        size="sm"
        variant="secondary"
        onClick={() => setShown(true)}
        data-testid={`${id}-start`}
      >
        Start {id}
      </Button>
      <div className="flex min-h-6 min-w-6 items-center" data-testid={`${id}-slot`}>
        {shown ? <Loader delay={delay} data-testid={`${id}-loader`} /> : null}
      </div>
    </div>
  );
}

export function Fixtures() {
  const [busy, setBusy] = React.useState(true);
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 p-6">
      <h1 className="text-2xl font-semibold">Loading fixtures</h1>

      <section aria-label="Skeleton animations" className="flex flex-col gap-3">
        <Skeleton data-testid="skeleton-shimmer" className="h-8 w-64" />
        <Skeleton data-testid="skeleton-pulse" animation="pulse" className="h-8 w-64" />
        <Skeleton data-testid="skeleton-none" animation="none" className="h-8 w-64" />
        <Skeleton data-testid="skeleton-circle" className="size-10 rounded-full" />
        <Skeleton data-testid="skeleton-class" className="h-8 w-64 rounded-[3px]" />
      </section>

      <section aria-label="Skeleton surfaces" className="flex flex-col gap-3">
        <div className="bg-background p-4" data-testid="surface-page">
          <Skeleton data-testid="on-page" className="h-8 w-64" />
        </div>
        <Card data-testid="surface-card">
          <CardHeader>
            <CardTitle>Card</CardTitle>
          </CardHeader>
          <CardContent>
            <Skeleton data-testid="on-card" className="h-8 w-64" />
          </CardContent>
        </Card>
      </section>

      <section aria-label="Loader variants" className="flex flex-wrap items-center gap-6">
        <Loader data-testid="spinner" />
        <Loader variant="dots" data-testid="dots" />
        <Loader variant="bars" data-testid="bars" />
        <Loader size="sm" data-testid="size-sm" />
        <Loader data-testid="size-default" />
        <Loader size="lg" data-testid="size-lg" />
        <Loader size="xl" data-testid="size-xl" />
        <Loader
          data-testid="size-custom"
          style={{ "--ok-loader-size": "40px" } as React.CSSProperties}
        />
        <Loader speed={2} data-testid="speed-spinner" />
        <Loader variant="dots" speed={2} data-testid="speed-dots" />
        <Loader label="Saving" data-testid="labelled" />
        <Loader variant="dots" size="xl" data-testid="dots-xl" />
        <Loader variant="bars" size="xl" data-testid="bars-xl" />
      </section>

      <section aria-label="Loader beside Button" className="flex flex-wrap items-center gap-6">
        <Button state="loading" data-testid="button-loading">
          Save
        </Button>
        <Loader size="sm" data-testid="beside-loader" />
        <Button size="sm" variant="secondary" data-testid="button-with-loader">
          <Loader size="sm" aria-hidden="true" data-testid="hidden-loader" />
          Save
        </Button>
      </section>

      <section aria-label="Delay" className="flex flex-col gap-3">
        <Brief delay={400} lives={150} id="fast" />
        <Brief delay={300} lives={5000} id="slow" />
        <Brief delay={0} lives={5000} id="immediate" />
      </section>

      <section aria-label="Loading region" className="flex flex-col gap-3">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setBusy((value) => !value)}
          data-testid="toggle-busy"
        >
          {busy ? "Finish loading" : "Load again"}
        </Button>
        <div
          aria-busy={busy}
          data-testid="region"
          className="flex flex-col gap-3 rounded-xl border p-4"
        >
          {busy ? (
            <>
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-full" />
              <Loader delay={200} data-testid="region-loader" />
            </>
          ) : (
            <p data-testid="region-content">Loaded content</p>
          )}
        </div>
      </section>
    </main>
  );
}
