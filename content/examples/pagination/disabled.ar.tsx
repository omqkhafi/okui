import { Pagination } from "@/components/okui/pagination";

// `disabled` turns every page and step off. Previous and Next are off by themselves at the ends.
export default function PaginationDisabledExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Pagination aria-label="معطّل" pageCount={8} defaultPage={4} disabled />
      <Pagination aria-label="في الصفحة الأولى" pageCount={8} defaultPage={1} />
    </div>
  );
}
