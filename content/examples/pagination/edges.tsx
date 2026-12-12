import { Pagination } from "@/components/okui/pagination";

// `edges` adds First and Last, which go to the ends in one press.
export default function PaginationEdgesExample() {
  return <Pagination aria-label="Articles" pageCount={20} defaultPage={10} edges />;
}
