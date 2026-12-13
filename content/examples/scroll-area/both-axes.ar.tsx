import { ScrollArea } from "@/components/okui/scroll-area";

const releases = [
  ["v1.12.0", "28 أكتوبر 2026", "الأحدث", "18,204", "4.3 م.ب", "20+"],
  ["v1.11.2", "14 أكتوبر 2026", "مستقر", "26,931", "4.2 م.ب", "20+"],
  ["v1.11.1", "2 أكتوبر 2026", "مستقر", "9,412", "4.2 م.ب", "20+"],
  ["v1.11.0", "23 سبتمبر 2026", "مستقر", "31,077", "4.2 م.ب", "20+"],
  ["v1.10.3", "9 سبتمبر 2026", "مستقر", "12,640", "4.1 م.ب", "18+"],
  ["v1.10.2", "27 أغسطس 2026", "مستقر", "8,315", "4.1 م.ب", "18+"],
  ["v1.10.1", "18 أغسطس 2026", "مستقر", "5,902", "4.1 م.ب", "18+"],
  ["v1.10.0", "5 أغسطس 2026", "مستقر", "22,486", "4.0 م.ب", "18+"],
  ["v1.9.4", "21 يوليو 2026", "متقادم", "3,118", "3.9 م.ب", "18+"],
  ["v1.9.3", "8 يوليو 2026", "متقادم", "2,764", "3.9 م.ب", "18+"],
];

const heads = ["الإصدار", "تاريخ الإصدار", "الحالة", "التنزيلات", "الحجم", "Node"];

// `orientation="both"` draws both scrollbars and the corner where they meet. The header row is
// sticky, so it stays in view while the rows scroll under it.
export default function ScrollAreaBothAxesExample() {
  return (
    <ScrollArea
      orientation="both"
      type="auto"
      label="الإصدارات"
      bordered
      className="h-72 w-lg max-w-full"
    >
      <table className="w-max min-w-full border-separate border-spacing-0 text-sm">
        <thead>
          <tr>
            {heads.map((head) => (
              <th
                key={head}
                scope="col"
                className="sticky top-0 border-b border-border bg-background px-4 py-2.5 text-start font-medium whitespace-nowrap"
              >
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {releases.map(([version, ...cells]) => (
            <tr key={version}>
              <th
                scope="row"
                className="border-b border-border px-4 py-2.5 text-start font-medium whitespace-nowrap"
              >
                {version}
              </th>
              {cells.map((cell, index) => (
                <td
                  key={index}
                  className="border-b border-border px-4 py-2.5 whitespace-nowrap text-muted-foreground"
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollArea>
  );
}
