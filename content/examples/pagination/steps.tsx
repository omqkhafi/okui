import { Pagination } from "@/components/okui/pagination";

// Previous and Next are named in the language of the page whatever they show.
export default function PaginationStepsExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Pagination aria-label="Icons" pageCount={8} defaultPage={3} steps="icon" />
      <Pagination aria-label="Icons and text" pageCount={8} defaultPage={3} steps="both" />
      <Pagination aria-label="Text" pageCount={8} defaultPage={3} steps="text" />
    </div>
  );
}
