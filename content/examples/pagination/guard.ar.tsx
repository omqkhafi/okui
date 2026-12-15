import { useState } from "react";

import { Label } from "@/components/okui/label";
import { Pagination } from "@/components/okui/pagination";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `details.cancel()` keeps the page, and a link does not follow its address.
export default function PaginationGuardExample() {
  const outcome = useOutcome(); // @outcome
  const [dirty, setDirty] = useState(true);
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
          outcome({ refusedPage: _page }); // @outcome
        }}
      />
    </div>
  );
}
