import { CodeInput } from "@/components/okui/code-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputCodeCompleteExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col items-start gap-2">
      <CodeInput
        onComplete={outcome} // @outcome
        aria-label="Verification code"
      />
    </div>
  );
}
