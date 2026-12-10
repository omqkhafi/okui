import { CodeInput } from "@/components/okui/code-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputCodeSuccessExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <CodeInput
      onValueChange={outcome} // @outcome
      aria-label="Verification code"
      success
      defaultValue="482913"
    />
  );
}
