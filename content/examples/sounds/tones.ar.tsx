"use client";

import { useState } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/okui/alert";
import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";
import { SoundProvider } from "@/lib/okui/sound";

// A toast answers with the sound of its type when it arrives. An Alert is silent unless it is given
// `sound`, which is for one that appears after something a person did.
function Tones() {
  const toast = useToaster();
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex w-xl max-w-full flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => toast.success("تم حفظ التغييرات")}>
          نجاح
        </Button>
        <Button variant="secondary" onClick={() => toast.warning("المساحة على وشك الامتلاء")}>
          تحذير
        </Button>
        <Button variant="secondary" onClick={() => toast.error("تعذّر الوصول إلى الخادم")}>
          خطأ
        </Button>
        <Button variant="secondary" onClick={() => setFailed(true)}>
          إظهار تنبيه
        </Button>
      </div>
      {failed ? (
        <Alert tone="destructive" sound dismissible onOpenChange={() => setFailed(false)}>
          <AlertTitle>رُفضت عملية الدفع</AlertTitle>
          <AlertDescription>تحقّق من رقم البطاقة ثم حاول مرة أخرى.</AlertDescription>
        </Alert>
      ) : null}
      <Toaster toaster={toast} />
    </div>
  );
}

export default function SoundsTonesExample() {
  return (
    <SoundProvider sounds={{ press: false }}>
      <Tones />
    </SoundProvider>
  );
}
