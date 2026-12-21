import { PasswordField } from "@/components/okui/password-field";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputTypePasswordExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <PasswordField
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="Password"
        placeholder="Password"
      />
    </div>
  );
}
