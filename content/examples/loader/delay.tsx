"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Loader } from "@/components/okui/loader";

// `delay` keeps the Loader invisible for that many milliseconds, in CSS. A load that ends sooner
// never shows it. The first button ends at 150 ms and the second at 2 s.
function Demo({ label, lives }: { label: string; lives: number }) {
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => setShown(false), lives);
    return () => clearTimeout(timer);
  }, [shown, lives]);
  return (
    <div className="flex items-center gap-3">
      <Button size="sm" variant="secondary" onClick={() => setShown(true)}>
        {label}
      </Button>
      <span className="inline-flex size-6 items-center justify-center">
        {shown ? <Loader delay={300} /> : null}
      </span>
    </div>
  );
}

export default function LoaderDelayExample() {
  return (
    <div className="flex flex-col gap-3">
      <Demo label="A quick load (150 ms)" lives={150} />
      <Demo label="A slow load (2 s)" lives={2000} />
    </div>
  );
}
