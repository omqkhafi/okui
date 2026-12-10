import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

export default function ToggleGroupVariantsExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <ToggleGroup aria-label="افتراضي" defaultValue={["a"]}>
        <ToggleGroupItem value="a">واحد</ToggleGroupItem>
        <ToggleGroupItem value="b">اثنان</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup variant="outline" aria-label="محدَّد" defaultValue={["a"]}>
        <ToggleGroupItem value="a">واحد</ToggleGroupItem>
        <ToggleGroupItem value="b">اثنان</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup variant="soft" aria-label="ناعم" defaultValue={["a"]}>
        <ToggleGroupItem value="a">واحد</ToggleGroupItem>
        <ToggleGroupItem value="b">اثنان</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup variant="solid" aria-label="ممتلئ" defaultValue={["a"]}>
        <ToggleGroupItem value="a">واحد</ToggleGroupItem>
        <ToggleGroupItem value="b">اثنان</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
