import { Label } from "@/components/okui/label";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";
import { Switch } from "@/components/okui/switch";
import { FieldLookProvider } from "@/hooks/okui/use-field-look";

// The same two controls, flat and with depth. Depth lifts the chosen item of the Segmented and the
// thumb of the Switch. The columns name it, so the page's own choice does not change them.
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
            <Segmented aria-label="View" defaultValue="week">
              <SegmentedItem value="day">Day</SegmentedItem>
              <SegmentedItem value="week">Week</SegmentedItem>
              <SegmentedItem value="month">Month</SegmentedItem>
            </Segmented>
            <Label>
              <Switch defaultChecked />
              Notifications
            </Label>
          </div>
        </FieldLookProvider>
      ))}
    </div>
  );
}
