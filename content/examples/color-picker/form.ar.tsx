"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { ColorPicker } from "@/components/okui/color-picker";

// يرسل الحقل المخفي القيمة باسم name، مثل #f97316. وتعيد إعادة تعيين النموذج المنتقي إلى defaultValue، والمعطّل لا يرسل شيئًا.
export default function ColorPickerFormExample() {
  const [sent, setSent] = useState<string | null>(null);
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(String(new FormData(event.currentTarget).get("brand")));
      }}
      onReset={() => setSent(null)}
    >
      <ColorPicker name="brand" label="لون الهوية" defaultValue="#f97316" popover />
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" size="sm">
          حفظ
        </Button>
        <Button type="reset" variant="secondary" size="sm">
          إعادة تعيين
        </Button>
        {sent ? (
          <span className="text-sm text-muted-foreground">
            المُرسَل: <bdi dir="ltr">{sent}</bdi>
          </span>
        ) : null}
      </div>
    </form>
  );
}
