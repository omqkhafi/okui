import { Pagination } from "@/components/okui/pagination";

// With `total` and `pageSize` it counts the pages itself, and `summary` says which items show.
export default function PaginationTotalExample() {
  return <Pagination aria-label="الطلبات" total={245} pageSize={10} defaultPage={3} summary />;
}
