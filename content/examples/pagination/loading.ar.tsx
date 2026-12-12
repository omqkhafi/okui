import { useState } from "react";

import { Pagination } from "@/components/okui/pagination";

// While the next page loads the pagination is `disabled`, so a second press cannot start a second
// request. The page it shows changes when the data arrives.
export default function PaginationLoadingExample() {
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const load = (next: number) => {
    setLoading(true);
    setTimeout(() => {
      setPage(next);
      setLoading(false);
    }, 700);
  };
  return (
    <div className="flex flex-col items-start gap-3">
      <Pagination
        aria-label="النتائج"
        pageCount={12}
        page={page}
        onPageChange={load}
        disabled={loading}
      />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {loading ? "جارٍ التحميل…" : `الصفحة المعروضة ${page}`}
      </p>
    </div>
  );
}
