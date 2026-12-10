import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// spacing is in steps of 0.25rem: 1 is the default, 4 is a full rem.
export default function ToggleGroupSpacingExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <ToggleGroup variant="outline" aria-label="المسافة الافتراضية" defaultValue={["a"]}>
        <ToggleGroupItem value="a">واحد</ToggleGroupItem>
        <ToggleGroupItem value="b">اثنان</ToggleGroupItem>
        <ToggleGroupItem value="c">ثلاثة</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup variant="outline" spacing={4} aria-label="مسافة واسعة" defaultValue={["a"]}>
        <ToggleGroupItem value="a">واحد</ToggleGroupItem>
        <ToggleGroupItem value="b">اثنان</ToggleGroupItem>
        <ToggleGroupItem value="c">ثلاثة</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
