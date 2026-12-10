import { ScrollArea } from "@/components/okui/scroll-area";

const swatches = [
  { name: "رمل", color: "#e6d8bf" },
  { name: "طين", color: "#c98b6b" },
  { name: "صدأ", color: "#a4502f" },
  { name: "طحلب", color: "#7d8b5a" },
  { name: "مريمية", color: "#b5c2a3" },
  { name: "ضباب", color: "#c9d1d6" },
  { name: "أردوازي", color: "#5b6b78" },
  { name: "حبر", color: "#2b2f36" },
];

// `orientation="horizontal"` scrolls the inline axis, so the row starts at the start of the page:
// the left in English and the right in Arabic. `type="auto"` keeps the scrollbar in view, and the
// vertical wheel moves the row (`wheelToHorizontal`).
export default function ScrollAreaHorizontalExample() {
  return (
    <ScrollArea orientation="horizontal" type="auto" label="الألوان" className="w-96 max-w-full">
      <ul className="flex w-max gap-3 p-4">
        {swatches.map((swatch) => (
          <li key={swatch.name} className="flex w-24 shrink-0 flex-col gap-2 text-sm">
            <div
              className="h-20 rounded-(--ok-radius-surface)"
              style={{ background: swatch.color }}
            />
            {swatch.name}
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}
