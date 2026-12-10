import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputSizeXlExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Input
      onValueChange={outcome} // @outcome
      size="xl"
      aria-label="الاسم"
      placeholder="كبير جدًا"
    />
  );
}
