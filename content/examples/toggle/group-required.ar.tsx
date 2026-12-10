import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { useOutcome } from "@/docs/outcome"; // @outcome

// deselectable={false} keeps one pressed once any is, so the group always holds a value.
export default function ToggleGroupRequiredExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ToggleGroup
      onValueChange={outcome} // @outcome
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
