import { ScrollArea } from "@/components/okui/scroll-area";

const releases = [
  ["v1.12.0", "Oct 28, 2026", "Latest", "18,204", "4.3 MB", "20+"],
  ["v1.11.2", "Oct 14, 2026", "Stable", "26,931", "4.2 MB", "20+"],
  ["v1.11.1", "Oct 2, 2026", "Stable", "9,412", "4.2 MB", "20+"],
  ["v1.11.0", "Sep 23, 2026", "Stable", "31,077", "4.2 MB", "20+"],
  ["v1.10.3", "Sep 9, 2026", "Stable", "12,640", "4.1 MB", "18+"],
  ["v1.10.2", "Aug 27, 2026", "Stable", "8,315", "4.1 MB", "18+"],
  ["v1.10.1", "Aug 18, 2026", "Stable", "5,902", "4.1 MB", "18+"],
  ["v1.10.0", "Aug 5, 2026", "Stable", "22,486", "4.0 MB", "18+"],
  ["v1.9.4", "Jul 21, 2026", "Deprecated", "3,118", "3.9 MB", "18+"],
  ["v1.9.3", "Jul 8, 2026", "Deprecated", "2,764", "3.9 MB", "18+"],
];

const heads = ["Version", "Released", "Status", "Downloads", "Size", "Node"];

// `orientation="both"` draws both scrollbars and the corner where they meet. The header row is
// sticky, so it stays in view while the rows scroll under it.
export default function ScrollAreaBothAxesExample() {
  return (
    <ScrollArea
      orientation="both"
      type="auto"
      label="Releases"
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
