import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { useOutcome } from "@/docs/outcome"; // @outcome

// orientation="vertical" stacks the items and moves focus with Up and Down.
export default function ToggleGroupVerticalExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ToggleGroup
      onValueChange={outcome} // @outcome
      orientation="vertical"
      variant="outline"
      spacing={0}
      aria-label="Sort by"
      defaultValue={["recent"]}
      deselectable={false}
    >
      <ToggleGroupItem value="recent">Most recent</ToggleGroupItem>
      <ToggleGroupItem value="popular">Most popular</ToggleGroupItem>
      <ToggleGroupItem value="name">Name</ToggleGroupItem>
    </ToggleGroup>
  );
}
