import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// orientation="vertical" stacks the items and moves focus with Up and Down.
export default function ToggleGroupVerticalExample() {
  return (
    <ToggleGroup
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
