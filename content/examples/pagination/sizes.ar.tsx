import { Pagination } from "@/components/okui/pagination";

// The sizes are the control tokens, so a pagination sits level with the buttons and fields beside it.
export default function PaginationSizesExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Pagination aria-label="صغير جدًا" pageCount={5} defaultPage={2} size="xs" />
      <Pagination aria-label="صغير" pageCount={5} defaultPage={2} size="sm" />
      <Pagination aria-label="افتراضي" pageCount={5} defaultPage={2} />
      <Pagination aria-label="كبير" pageCount={5} defaultPage={2} size="lg" />
      <Pagination aria-label="كبير جدًا" pageCount={5} defaultPage={2} size="xl" />
    </div>
  );
}
