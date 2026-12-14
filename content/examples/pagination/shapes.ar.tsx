import { Pagination } from "@/components/okui/pagination";

// `shape="pill"` is fully round. The roundness of `rounded` comes from the theme.
export default function PaginationShapesExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Pagination aria-label="مستدير الحواف" pageCount={6} defaultPage={3} variant="secondary" />
      <Pagination
        aria-label="كبسولة"
        pageCount={6}
        defaultPage={3}
        variant="secondary"
        shape="pill"
      />
    </div>
  );
}
