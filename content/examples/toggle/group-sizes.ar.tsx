import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Every item takes the size of the group.
export default function ToggleGroupSizesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col items-start gap-4">
      <ToggleGroup
        onValueChange={(value) => outcome(value, "صغير")} // @outcome
        variant="outline"
        size="sm"
        aria-label="صغير"
        defaultValue={["a"]}
      >
        <ToggleGroupItem value="a">واحد</ToggleGroupItem>
        <ToggleGroupItem value="b">اثنان</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup
        onValueChange={(value) => outcome(value, "افتراضي")} // @outcome
        variant="outline"
        aria-label="افتراضي"
        defaultValue={["a"]}
      >
        <ToggleGroupItem value="a">واحد</ToggleGroupItem>
        <ToggleGroupItem value="b">اثنان</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup
        onValueChange={(value) => outcome(value, "كبير")} // @outcome
        variant="outline"
        size="lg"
        aria-label="كبير"
        defaultValue={["a"]}
      >
        <ToggleGroupItem value="a">واحد</ToggleGroupItem>
        <ToggleGroupItem value="b">اثنان</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
