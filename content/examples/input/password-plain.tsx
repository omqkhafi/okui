import { PasswordInput } from "@/components/okui/password-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPasswordPlainExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <PasswordInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="Password"
        placeholder="Password"
        revealable={false}
      />
    </div>
  );
}
