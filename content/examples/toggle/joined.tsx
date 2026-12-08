import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// spacing={0} makes one bar: only the outer corners are round, in either direction of the page.
export default function ToggleJoinedExample() {
  return (
    <ToggleGroup aria-label="Range" variant="outline" spacing={0} defaultValue={["week"]}>
      <ToggleGroupItem value="day">Day</ToggleGroupItem>
      <ToggleGroupItem value="week">Week</ToggleGroupItem>
      <ToggleGroupItem value="month">Month</ToggleGroupItem>
    </ToggleGroup>
  );
}
