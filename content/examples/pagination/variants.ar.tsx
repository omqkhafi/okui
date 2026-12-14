import { Pagination } from "@/components/okui/pagination";

// `variant` is the look of every page and step, the ones of a Button. The current page takes
// `currentVariant`, a filled `default` unless it is told otherwise.
export default function PaginationVariantsExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Pagination aria-label="شفاف" pageCount={6} defaultPage={2} variant="ghost" />
      <Pagination aria-label="بإطار" pageCount={6} defaultPage={2} variant="secondary" />
      <Pagination aria-label="ثانوي" pageCount={6} defaultPage={2} variant="secondary" />
      <Pagination
        aria-label="بإطار وصفحة حالية هادئة"
        pageCount={6}
        defaultPage={2}
        variant="secondary"
        currentVariant="secondary"
      />
    </div>
  );
}
