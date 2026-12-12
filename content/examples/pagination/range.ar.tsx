import { Pagination } from "@/components/okui/pagination";

// `siblings` pages show on each side of the current page, and `boundaries` pages at each end. The
// list is as long on every page, so nothing moves under the pointer.
export default function PaginationRangeExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Pagination aria-label="جار واحد وحد واحد" pageCount={30} defaultPage={15} />
      <Pagination aria-label="جاران من كل جهة" pageCount={30} defaultPage={15} siblings={2} />
      <Pagination aria-label="حدّان في كل طرف" pageCount={30} defaultPage={15} boundaries={2} />
      <Pagination
        aria-label="الصفحة الحالية فقط"
        pageCount={30}
        defaultPage={15}
        siblings={0}
        boundaries={0}
      />
    </div>
  );
}
