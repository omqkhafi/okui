import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputAlwaysLeftAnyExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Input
      onValueChange={outcome} // @outcome
      alwaysLeft
      aria-label="اسم المستخدم"
      placeholder="username"
    />
  );
}
