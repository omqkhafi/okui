import { Pagination } from "@/components/okui/pagination";

// With `getHref` every page and step is a link: it works before a script loads, opens in a new tab
// with a modifier key, and is there for a crawler. This one follows a hash so the page stays put.
export default function PaginationLinksExample() {
  return (
    <Pagination
      aria-label="التدوينات"
      pageCount={12}
      defaultPage={3}
      getHref={(page) => `#posts-${page}`}
      variant="secondary"
    />
  );
}
