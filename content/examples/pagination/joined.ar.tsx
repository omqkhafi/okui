import { Pagination } from "@/components/okui/pagination";

// `joined` makes one bar: the buttons share their edges, and only the outer corners are round.
export default function PaginationJoinedExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Pagination aria-label="مضموم" pageCount={9} defaultPage={4} variant="secondary" joined />
      <Pagination
        aria-label="مضموم مع الطرفين وبشكل كبسولة"
        pageCount={9}
        defaultPage={4}
        variant="secondary"
        currentVariant="secondary"
        joined
        edges
        shape="pill"
      />
      <Pagination
        aria-label="مضموم ومدمج"
        pageCount={9}
        defaultPage={4}
        variant="secondary"
        joined
        compact
      />
    </div>
  );
}
