import { EmailInput } from "@/components/okui/email-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputEmailSuffixExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <EmailInput
      onValueChange={outcome} // @outcome
      suffix="@sac.com.sa"
      name="email"
      aria-label="البريد الإلكتروني"
      placeholder="name"
    />
  );
}
