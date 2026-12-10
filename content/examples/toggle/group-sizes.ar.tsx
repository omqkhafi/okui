import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// Every item takes the size of the group.
export default function ToggleGroupSizesExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <ToggleGroup variant="outline" size="sm" aria-label="صغير" defaultValue={["a"]}>
        <ToggleGroupItem value="a">واحد</ToggleGroupItem>
        <ToggleGroupItem value="b">اثنان</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup variant="outline" aria-label="افتراضي" defaultValue={["a"]}>
        <ToggleGroupItem value="a">واحد</ToggleGroupItem>
        <ToggleGroupItem value="b">اثنان</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup variant="outline" size="lg" aria-label="كبير" defaultValue={["a"]}>
        <ToggleGroupItem value="a">واحد</ToggleGroupItem>
        <ToggleGroupItem value="b">اثنان</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
