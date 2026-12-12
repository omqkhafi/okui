import { PasswordInput } from "@/components/okui/password-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPasswordGenerateExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <PasswordInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="Password"
        placeholder="Password"
        generate
        copyable
        strength
      />
    </div>
  );
}
