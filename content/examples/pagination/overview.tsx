import { Pagination } from "@/components/okui/pagination";
import { useOutcome } from "@/docs/outcome"; // @outcome

// With no children it lays out Previous, the pages, the gaps and Next. `page` counts from 1.
export default function PaginationOverviewExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Pagination
      aria-label="Search results"
      pageCount={10}
      defaultPage={4}
      onPageChange={outcome} // @outcome
    />
  );
}
