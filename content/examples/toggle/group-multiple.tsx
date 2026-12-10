import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// With multiple, any number can stay pressed.
export default function ToggleGroupMultipleExample() {
  return (
    <ToggleGroup multiple variant="outline" aria-label="Repeat on" defaultValue={["sun", "tue"]}>
      <ToggleGroupItem value="sat">Sat</ToggleGroupItem>
      <ToggleGroupItem value="sun">Sun</ToggleGroupItem>
      <ToggleGroupItem value="mon">Mon</ToggleGroupItem>
      <ToggleGroupItem value="tue">Tue</ToggleGroupItem>
      <ToggleGroupItem value="wed">Wed</ToggleGroupItem>
      <ToggleGroupItem value="thu">Thu</ToggleGroupItem>
      <ToggleGroupItem value="fri">Fri</ToggleGroupItem>
    </ToggleGroup>
  );
}
