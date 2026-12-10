import { Waterfall, type WaterfallNode } from "@/components/okui/waterfall";

const requests: WaterfallNode[] = [
  { value: "page", label: "/checkout", start: 0, duration: 240, tone: "success" },
  { value: "css", label: "app.css", start: 250, duration: 60, tone: "muted" },
  { value: "js", label: "app.js", start: 252, duration: 380, tone: "success" },
  { value: "old", label: "/old-cart", start: 260, duration: 90, tone: "info" },
  { value: "search", label: "api/search", start: 640, duration: 720, tone: "warning" },
  { value: "pay", label: "api/pay", start: 650, duration: 300, tone: "danger" },
];

const statuses: Record<string, string> = {
  page: "200",
  css: "304",
  js: "200",
  old: "301",
  search: "200",
  pay: "500",
};

// `tone` colors a bar: `default` is the primary color, and `success`, `warning`, `danger`, `info`
// and `muted` take the colors of the theme. Color is not the only signal: the status column says
// the same in words.
export default function WaterfallTonesExample() {
  return (
    <Waterfall
      aria-label="Requests by status"
      items={requests}
      columns={[
        {
          id: "status",
          header: "Status",
          cell: (request) => statuses[request.value],
          width: "4.5rem",
          align: "end",
        },
      ]}
    />
  );
}
