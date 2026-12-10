import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// deselectable={false} keeps one pressed once any is, so the group always holds a value.
export default function ToggleGroupRequiredExample() {
  return (
    <ToggleGroup
      aria-label="Alignment"
      variant="outline"
      defaultValue={["start"]}
      deselectable={false}
    >
      <ToggleGroupItem value="start">Start</ToggleGroupItem>
      <ToggleGroupItem value="center">Center</ToggleGroupItem>
      <ToggleGroupItem value="end">End</ToggleGroupItem>
    </ToggleGroup>
  );
}
