import { Pagination } from "@/components/okui/pagination";

// `siblings` pages show on each side of the current page, and `boundaries` pages at each end. The
// list is as long on every page, so nothing moves under the pointer.
export default function PaginationRangeExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Pagination aria-label="One sibling, one boundary" pageCount={30} defaultPage={15} />
      <Pagination aria-label="Two siblings" pageCount={30} defaultPage={15} siblings={2} />
      <Pagination aria-label="Two boundaries" pageCount={30} defaultPage={15} boundaries={2} />
      <Pagination
        aria-label="Only the current page"
        pageCount={30}
        defaultPage={15}
        siblings={0}
        boundaries={0}
      />
    </div>
  );
}
