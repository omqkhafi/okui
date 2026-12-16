import { Calendar } from "@/components/okui/calendar";
import { FieldLookProvider } from "@/hooks/okui/use-field-look";

// The same calendar, flat and with depth. Depth adds the light along the top edge of the surface.
// The columns name it, so the page's own choice does not change them.
const COLUMNS = [
  { title: "Without depth", depth: false },
  { title: "With depth", depth: true },
] as const;

export default function ShadowsDepthExample() {
  return (
    <div className="grid w-full gap-8 sm:grid-cols-2">
      {COLUMNS.map((column) => (
        <FieldLookProvider key={column.title} depth={column.depth}>
          <div className="flex flex-col items-center gap-4">
            <span className="text-sm text-muted-foreground">{column.title}</span>
            <Calendar defaultMonth="2026-11" defaultValue="2026-11-12" />
          </div>
        </FieldLookProvider>
      ))}
    </div>
  );
}
