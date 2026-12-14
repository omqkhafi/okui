import {
  Pagination,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
  PaginationStatus,
} from "@/components/okui/pagination";

// The parts, for a layout of your own: a short row with no gaps, and Previous and Next around the
// status. They read the options of the root.
export default function PaginationComposeExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Pagination aria-label="Five pages" pageCount={5} variant="secondary">
        <PaginationList>
          {[1, 2, 3, 4, 5].map((page) => (
            <PaginationItem key={page}>
              <PaginationLink page={page} />
            </PaginationItem>
          ))}
        </PaginationList>
      </Pagination>
      <Pagination
        aria-label="Steps around the status"
        pageCount={20}
        defaultPage={7}
        steps="both"
        variant="secondary"
      >
        <PaginationList className="w-72 justify-between">
          <PaginationItem>
            <PaginationPrevious />
          </PaginationItem>
          <PaginationItem>
            <PaginationStatus />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext />
          </PaginationItem>
        </PaginationList>
      </Pagination>
    </div>
  );
}
