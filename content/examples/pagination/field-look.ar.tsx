import { Pagination } from "@/components/okui/pagination";

// The page size select and the page field take the look of every field: `fieldVariant` and
// `focusRing`, or a FieldLookProvider above.
export default function PaginationFieldLookExample() {
  return (
    <Pagination
      aria-label="الطلبات"
      total={245}
      pageSizes={[10, 25, 50]}
      goto
      fieldVariant="soft"
      focusRing
    />
  );
}
