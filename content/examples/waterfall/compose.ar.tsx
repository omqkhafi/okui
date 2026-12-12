import {
  Waterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallCell,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallLabel,
  WaterfallMark,
  WaterfallRow,
  WaterfallRowHeader,
} from "@/components/okui/waterfall";

const requests = [
  { value: "document", label: "/", start: 0, duration: 182, kind: "HTML" },
  { value: "script", label: "app.js", start: 192, duration: 410, kind: "سكربت" },
  { value: "user", label: "api/user", start: 610, duration: 240, kind: "JSON" },
];

// Lay the parts out yourself. The columns are the `--ok-waterfall-cols` grid tracks of the root,
// one per cell of a row, and a bar takes children, drawn over it. `getBarLabel` says in your words
// what a screen reader hears for a bar, with the start and the duration already formatted.
export default function WaterfallComposeExample() {
  return (
    <Waterfall
      aria-label="الطلبات بتخطيط يدوي"
      items={requests}
      className="[--ok-waterfall-cols:minmax(7rem,11rem)_5rem_minmax(14rem,1fr)]"
      getBarLabel={(request, { start, duration }) =>
        `${request.label}: يبدأ عند ${start}, يستمر ${duration}`
      }
    >
      <WaterfallHeaderRow>
        <WaterfallColumnHeader>الاسم</WaterfallColumnHeader>
        <WaterfallColumnHeader>النوع</WaterfallColumnHeader>
        <WaterfallColumnHeader aria-label="المحور الزمني">
          <WaterfallAxis maxTicks={5} />
          <WaterfallMark time={620}>اكتمل التحميل</WaterfallMark>
        </WaterfallColumnHeader>
      </WaterfallHeaderRow>
      {requests.map((request) => (
        <WaterfallRow key={request.value} value={request.value}>
          <WaterfallRowHeader>
            <WaterfallLabel>{request.label}</WaterfallLabel>
          </WaterfallRowHeader>
          <WaterfallCell>{request.kind}</WaterfallCell>
          <WaterfallBar tone={request.value === "user" ? "info" : "default"} />
        </WaterfallRow>
      ))}
    </Waterfall>
  );
}
