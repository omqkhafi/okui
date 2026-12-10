import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// spacing is in steps of 0.25rem: 1 is the default, 4 is a full rem.
export default function ToggleGroupSpacingExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <ToggleGroup variant="outline" aria-label="Default spacing" defaultValue={["a"]}>
        <ToggleGroupItem value="a">One</ToggleGroupItem>
        <ToggleGroupItem value="b">Two</ToggleGroupItem>
        <ToggleGroupItem value="c">Three</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup variant="outline" spacing={4} aria-label="Wide spacing" defaultValue={["a"]}>
        <ToggleGroupItem value="a">One</ToggleGroupItem>
        <ToggleGroupItem value="b">Two</ToggleGroupItem>
        <ToggleGroupItem value="c">Three</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
