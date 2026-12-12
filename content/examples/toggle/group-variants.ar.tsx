import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function ToggleGroupVariantsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col items-start gap-4">
      <ToggleGroup
        onValueChange={(value) => outcome(value, "افتراضي")} // @outcome
        aria-label="افتراضي"
        defaultValue={["a"]}
      >
        <ToggleGroupItem value="a">واحد</ToggleGroupItem>
        <ToggleGroupItem value="b">اثنان</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup
        onValueChange={(value) => outcome(value, "محدَّد")} // @outcome
        variant="outline"
        aria-label="محدَّد"
        defaultValue={["a"]}
      >
        <ToggleGroupItem value="a">واحد</ToggleGroupItem>
        <ToggleGroupItem value="b">اثنان</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup
        onValueChange={(value) => outcome(value, "ناعم")} // @outcome
        variant="soft"
        aria-label="ناعم"
        defaultValue={["a"]}
      >
        <ToggleGroupItem value="a">واحد</ToggleGroupItem>
        <ToggleGroupItem value="b">اثنان</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup
        onValueChange={(value) => outcome(value, "ممتلئ")} // @outcome
        variant="solid"
        aria-label="ممتلئ"
        defaultValue={["a"]}
      >
        <ToggleGroupItem value="a">واحد</ToggleGroupItem>
        <ToggleGroupItem value="b">اثنان</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
