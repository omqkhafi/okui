"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Loader } from "@/components/okui/loader";

// يُبقي `delay` المؤشر غير مرئي بعدد المللي ثانية المعطى، بـ CSS. والتحميل الذي ينتهي قبل ذلك لا
// يُظهره أبدًا. ينتهي الزر الأول عند ١٥٠ مللي ثانية، والثاني عند ثانيتين.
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
      <Demo label="تحميل سريع (١٥٠ مللي ثانية)" lives={150} />
      <Demo label="تحميل بطيء (ثانيتان)" lives={2000} />
    </div>
  );
}
