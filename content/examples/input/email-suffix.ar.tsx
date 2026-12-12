import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputEmailSuffixExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Input
      onValueChange={outcome} // @outcome
      type="email"
      suffix="@sac.com.sa"
      name="email"
      aria-label="البريد الإلكتروني"
      placeholder="name"
    />
  );
}
