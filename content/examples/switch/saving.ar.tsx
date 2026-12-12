"use client";

import { useState } from "react";

import { Label } from "@/components/okui/label";
import { Loader } from "@/components/okui/loader";
import { Switch, SwitchThumb } from "@/components/okui/switch";

// A SwitchThumb of your own holds a spinner while the change is saved. The switch is read only
// meanwhile, so a second press cannot change it.
export default function SwitchSavingExample() {
  const [on, setOn] = useState(false);
  const [saving, setSaving] = useState(false);

  function change(next: boolean) {
    setOn(next);
    setSaving(true);
    setTimeout(() => setSaving(false), 900);
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Label>
        <Switch checked={on} readOnly={saving} onCheckedChange={change}>
          <SwitchThumb>
            {saving ? <Loader aria-hidden className="[--ok-loader-size:0.625rem]" /> : null}
          </SwitchThumb>
        </Switch>
        التحقق بخطوتين
      </Label>
      <p role="status" className="text-sm text-muted-foreground">
        {saving ? "جارٍ الحفظ…" : on ? "تم التفعيل." : "تم الإيقاف."}
      </p>
    </div>
  );
}
