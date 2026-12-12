import { Pagination } from "@/components/okui/pagination";

// `compact` shows "Page 3 of 10" in place of the pages. `compact="narrow"` does it only on a screen
// narrower than the `sm` breakpoint: shrink the window to see the pages come back.
export default function PaginationCompactExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Pagination aria-label="مدمج دائمًا" pageCount={10} defaultPage={3} compact steps="both" />
      <Pagination
        aria-label="مدمج على الشاشة الضيقة"
        pageCount={10}
        defaultPage={3}
        compact="narrow"
      />
    </div>
  );
}
