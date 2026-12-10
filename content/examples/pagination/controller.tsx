import { useState } from "react";

import { Button } from "@/components/okui/button";
import { createPaginationController, Pagination } from "@/components/okui/pagination";

// A controller pages it from anywhere, without controlling it: buttons elsewhere, a shortcut.
export default function PaginationControllerExample() {
  const [controller] = useState(createPaginationController);
  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={() => controller.previous()}>
          Previous
        </Button>
        <Button size="sm" variant="outline" onClick={() => controller.next()}>
          Next
        </Button>
        <Button size="sm" variant="outline" onClick={() => controller.setPage(5)}>
          Page 5
        </Button>
      </div>
      <Pagination aria-label="Chapters" pageCount={9} controller={controller} />
    </div>
  );
}
