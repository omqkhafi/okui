import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// One at a time. Pressing the pressed one clears it; deselectable={false} keeps one always pressed.
export default function ToggleSingleExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <ToggleGroup aria-label="View" variant="outline" defaultValue={["list"]}>
        <ToggleGroupItem value="list">List</ToggleGroupItem>
        <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
        <ToggleGroupItem value="table">Table</ToggleGroupItem>
      </ToggleGroup>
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
    </div>
  );
}
