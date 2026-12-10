import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { useOutcome } from "@/docs/outcome"; // @outcome

// orientation="vertical" stacks the items and moves focus with Up and Down.
export default function ToggleGroupVerticalExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ToggleGroup
      onValueChange={outcome} // @outcome
      orientation="vertical"
      variant="outline"
      spacing={0}
      aria-label="الترتيب حسب"
      defaultValue={["recent"]}
      deselectable={false}
    >
      <ToggleGroupItem value="recent">الأحدث</ToggleGroupItem>
      <ToggleGroupItem value="popular">الأكثر شيوعًا</ToggleGroupItem>
      <ToggleGroupItem value="name">الاسم</ToggleGroupItem>
    </ToggleGroup>
  );
}
