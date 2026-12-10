import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// deselectable={false} keeps one pressed once any is, so the group always holds a value.
export default function ToggleGroupRequiredExample() {
  return (
    <ToggleGroup
      aria-label="المحاذاة"
      variant="outline"
      defaultValue={["start"]}
      deselectable={false}
    >
      <ToggleGroupItem value="start">البداية</ToggleGroupItem>
      <ToggleGroupItem value="center">الوسط</ToggleGroupItem>
      <ToggleGroupItem value="end">النهاية</ToggleGroupItem>
    </ToggleGroup>
  );
}
