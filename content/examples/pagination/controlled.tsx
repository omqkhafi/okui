import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Pagination } from "@/components/okui/pagination";

// `page` and `onPageChange` hold the page in your own state, from 1.
export default function PaginationControlledExample() {
  const [page, setPage] = useState(1);
  return (
    <div className="flex flex-col items-start gap-3">
      <Pagination aria-label="Messages" pageCount={10} page={page} onPageChange={setPage} />
      <div className="flex items-center gap-2">
        <Button size="sm" variant="secondary" onClick={() => setPage(1)}>
          Go to the first page
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setPage(10)}>
          Go to the last page
        </Button>
        <span className="text-sm text-muted-foreground tabular-nums">Page {page}</span>
      </div>
    </div>
  );
}
