import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { useOutcome } from "@/docs/outcome"; // @outcome

// With multiple, any number can stay pressed.
export default function ToggleGroupMultipleExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ToggleGroup
      onValueChange={outcome} // @outcome
      multiple
      variant="outline"
      aria-label="التكرار في"
      defaultValue={["sun", "tue"]}
    >
      <ToggleGroupItem value="sat">سبت</ToggleGroupItem>
      <ToggleGroupItem value="sun">أحد</ToggleGroupItem>
      <ToggleGroupItem value="mon">اثنين</ToggleGroupItem>
      <ToggleGroupItem value="tue">ثلاثاء</ToggleGroupItem>
      <ToggleGroupItem value="wed">أربعاء</ToggleGroupItem>
      <ToggleGroupItem value="thu">خميس</ToggleGroupItem>
      <ToggleGroupItem value="fri">جمعة</ToggleGroupItem>
    </ToggleGroup>
  );
}
