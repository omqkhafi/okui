import { Pagination } from "@/components/okui/pagination";

// With `jump` a gap can be pressed: it goes to the middle of the pages it hides, and shows an
// arrow of its direction while it has the pointer or the focus.
export default function PaginationJumpExample() {
  return <Pagination aria-label="Archive" pageCount={100} defaultPage={50} jump />;
}
