import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Every item takes the size of the group.
export default function ToggleGroupSizesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col items-start gap-4">
      <ToggleGroup
        onValueChange={(value) => outcome(value, "Small")} // @outcome
        variant="outline"
        size="sm"
        aria-label="Small"
        defaultValue={["a"]}
      >
        <ToggleGroupItem value="a">One</ToggleGroupItem>
        <ToggleGroupItem value="b">Two</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup
        onValueChange={(value) => outcome(value, "Default")} // @outcome
        variant="outline"
        aria-label="Default"
        defaultValue={["a"]}
      >
        <ToggleGroupItem value="a">One</ToggleGroupItem>
        <ToggleGroupItem value="b">Two</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup
        onValueChange={(value) => outcome(value, "Large")} // @outcome
        variant="outline"
        size="lg"
        aria-label="Large"
        defaultValue={["a"]}
      >
        <ToggleGroupItem value="a">One</ToggleGroupItem>
        <ToggleGroupItem value="b">Two</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
