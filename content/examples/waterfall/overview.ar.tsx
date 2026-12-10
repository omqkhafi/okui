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
  document: "14 ك.ب",
  styles: "8 ك.ب",
  script: "212 ك.ب",
  font: "48 ك.ب",
  user: "1 ك.ب",
  avatar: "36 ك.ب",
};

// `items` is every span with its start and duration in milliseconds. The waterfall draws the
// header, the axis, a row for each span and its bar, and keeps one tab stop: Tab enters once, the
// arrow keys move between rows, and a bar tells a screen reader when its span starts and how long
// it lasts. A column adds a cell to each row, and a mark draws a moment across every row.
export default function WaterfallOverviewExample() {
  return (
    <Waterfall
      aria-label="طلبات الشبكة"
      items={requests}
      defaultValue="script"
      columns={[
        {
          id: "size",
          header: "الحجم",
          cell: (request) => sizes[request.value],
          width: "5rem",
          align: "end",
        },
      ]}
      marks={[{ time: 620, label: "اكتمال تحميل الصفحة" }]}
    />
  );
}
