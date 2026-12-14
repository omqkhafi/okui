"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Loader } from "@/components/okui/loader";

// مؤشر واحد للمنطقة. الحاوية `aria-busy` أثناء التحميل، والمؤشر هو الوحيد الذي يعلن ذلك.
// ويمنع `delay` ومضه عند التحميل السريع.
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
        {loading ? "إنهاء التحميل" : "تحميل مرة أخرى"}
      </Button>
      <section
        aria-busy={loading}
        aria-labelledby="loader-region-title"
        className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-(--ok-radius-surface) border border-border p-4"
      >
        <h3 id="loader-region-title" className="text-sm font-medium">
          النشاط الأخير
        </h3>
        {loading ? (
          <Loader delay={200} label="جارٍ تحميل النشاط الأخير" />
        ) : (
          <p className="text-sm text-muted-foreground">اكتملت ثلاث مهام اليوم.</p>
        )}
      </section>
    </div>
  );
}
