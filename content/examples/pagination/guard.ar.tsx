import { useState } from "react";

import { Label } from "@/components/okui/label";
import { Pagination } from "@/components/okui/pagination";
import { Switch } from "@/components/okui/switch";

// `details.cancel()` keeps the page, and a link does not follow its address.
export default function PaginationGuardExample() {
  const [dirty, setDirty] = useState(true);
  const [blocked, setBlocked] = useState(0);
  return (
    <div className="flex flex-col items-start gap-3">
      <Label>
        <Switch checked={dirty} onCheckedChange={setDirty} />
        تغييرات غير محفوظة
      </Label>
      <Pagination
        aria-label="الخطوات"
        pageCount={8}
        onPageChange={(_page, details) => {
          if (!dirty) return;
          details.cancel();
          setBlocked((count) => count + 1);
        }}
      />
      <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
        مرّات رفض تغيير الصفحة: {blocked}
      </p>
    </div>
  );
}
