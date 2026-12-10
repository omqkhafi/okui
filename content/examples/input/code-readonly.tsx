import { CodeInput } from "@/components/okui/code-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputCodeReadonlyExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <CodeInput
      onValueChange={outcome} // @outcome
      aria-label="Verification code"
      readOnly
      defaultValue="482913"
    />
  );
}
