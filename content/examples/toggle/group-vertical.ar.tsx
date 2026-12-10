import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// orientation="vertical" stacks the items and moves focus with Up and Down.
export default function ToggleGroupVerticalExample() {
  return (
    <ToggleGroup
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
