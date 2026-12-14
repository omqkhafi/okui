import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Pagination } from "@/components/okui/pagination";

// `page` and `onPageChange` hold the page in your own state, from 1.
export default function PaginationControlledExample() {
  const [page, setPage] = useState(1);
  return (
    <div className="flex flex-col items-start gap-3">
      <Pagination aria-label="الرسائل" pageCount={10} page={page} onPageChange={setPage} />
      <div className="flex items-center gap-2">
        <Button size="sm" variant="secondary" onClick={() => setPage(1)}>
          اذهب إلى الصفحة الأولى
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setPage(10)}>
          اذهب إلى الصفحة الأخيرة
        </Button>
        <span className="text-sm text-muted-foreground tabular-nums">الصفحة {page}</span>
      </div>
    </div>
  );
}
