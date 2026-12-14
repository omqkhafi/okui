import { useState } from "react";

import { Pagination } from "@/components/okui/pagination";

const orders = Array.from({ length: 245 }, (_, index) => `الطلب ${1000 + index}`);

// The summary, the page size, the pages and a field to go to a page, with the rows they page.
export default function PaginationTableExample() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const rows = orders.slice((page - 1) * pageSize, page * pageSize);
  return (
    <div className="flex w-full max-w-3xl flex-col gap-4">
      <ul className="m-0 list-none divide-y divide-border rounded-(--ok-radius-surface) border border-border p-0 text-sm">
        {rows.map((order) => (
          <li key={order} className="px-3 py-2">
            {order}
          </li>
        ))}
      </ul>
      <Pagination
        aria-label="الطلبات"
        total={orders.length}
        page={page}
        onPageChange={setPage}
        pageSize={pageSize}
        onPageSizeChange={setPageSize}
        pageSizes={[5, 10, 25]}
        variant="secondary"
        edges
        summary
        goto
      />
    </div>
  );
}
