import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { UserIcon } from "@/lib/okui/icons/user";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputTextIconExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Input
      onValueChange={outcome} // @outcome
      icon={<Icon icon={UserIcon} />}
      aria-label="اسم المستخدم"
      placeholder="اسم المستخدم"
    />
  );
}
