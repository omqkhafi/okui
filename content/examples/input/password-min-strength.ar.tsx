import { PasswordInput } from "@/components/okui/password-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPasswordMinStrengthExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <PasswordInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="كلمة المرور"
        placeholder="كلمة المرور"
        strength
        minStrength={3}
      />
    </div>
  );
}
