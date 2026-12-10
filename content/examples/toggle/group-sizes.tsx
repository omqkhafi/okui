import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// Every item takes the size of the group.
export default function ToggleGroupSizesExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <ToggleGroup variant="outline" size="sm" aria-label="Small" defaultValue={["a"]}>
        <ToggleGroupItem value="a">One</ToggleGroupItem>
        <ToggleGroupItem value="b">Two</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup variant="outline" aria-label="Default" defaultValue={["a"]}>
        <ToggleGroupItem value="a">One</ToggleGroupItem>
        <ToggleGroupItem value="b">Two</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup variant="outline" size="lg" aria-label="Large" defaultValue={["a"]}>
        <ToggleGroupItem value="a">One</ToggleGroupItem>
        <ToggleGroupItem value="b">Two</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
