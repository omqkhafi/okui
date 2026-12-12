import { Waterfall, type WaterfallNode } from "@/components/okui/waterfall";

const requests: WaterfallNode[] = [
  { value: "document", label: "/", start: 0, duration: 182 },
  { value: "styles", label: "app.css", start: 190, duration: 96 },
  { value: "script", label: "app.js", start: 192, duration: 410 },
  { value: "font", label: "inter.woff2", start: 300, duration: 220 },
  { value: "user", label: "api/user", start: 610, duration: 240 },
  { value: "avatar", label: "avatar.png", start: 860, duration: 150 },
];

const sizes: Record<string, string> = {
  document: "14 kB",
  styles: "8 kB",
  script: "212 kB",
  font: "48 kB",
  user: "1 kB",
  avatar: "36 kB",
};

// `items` is every span with its start and duration in milliseconds. The waterfall draws the
// header, the axis, a row for each span and its bar, and keeps one tab stop: Tab enters once, the
// arrow keys move between rows, and a bar tells a screen reader when its span starts and how long
// it lasts. A column adds a cell to each row, and a mark draws a moment across every row.
export default function WaterfallOverviewExample() {
  return (
    <Waterfall
      aria-label="Network requests"
      items={requests}
      defaultValue="script"
      columns={[
        {
          id: "size",
          header: "Size",
          cell: (request) => sizes[request.value],
          width: "5rem",
          align: "end",
        },
      ]}
      marks={[{ time: 620, label: "DOMContentLoaded" }]}
    />
  );
}
