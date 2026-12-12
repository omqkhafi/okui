import { CodeInput } from "@/components/okui/code-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputCodeHexExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <CodeInput
      onValueChange={outcome} // @outcome
      aria-label="Verification code"
      pattern={/[0-9A-F]/i}
      uppercase
    />
  );
}
