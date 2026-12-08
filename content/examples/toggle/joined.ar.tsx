import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// spacing={0} makes one bar: only the outer corners are round, in either direction of the page.
export default function ToggleJoinedExample() {
  return (
    <ToggleGroup aria-label="النطاق" variant="outline" spacing={0} defaultValue={["week"]}>
      <ToggleGroupItem value="day">يوم</ToggleGroupItem>
      <ToggleGroupItem value="week">أسبوع</ToggleGroupItem>
      <ToggleGroupItem value="month">شهر</ToggleGroupItem>
    </ToggleGroup>
  );
}
