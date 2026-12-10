import { Pagination } from "@/components/okui/pagination";

// The digits are Western in both languages unless `locale` asks for others.
export default function PaginationDigitsExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Pagination aria-label="Western digits" total={245} defaultPage={3} summary />
      <Pagination
        aria-label="Arabic-Indic digits"
        total={245}
        defaultPage={3}
        summary
        locale="ar-EG"
      />
    </div>
  );
}
