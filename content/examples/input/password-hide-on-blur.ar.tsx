import { PasswordInput } from "@/components/okui/password-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPasswordHideOnBlurExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <PasswordInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="كلمة المرور"
        placeholder="كلمة المرور"
        hideOnBlur
        defaultValue="correct-horse"
      />
    </div>
  );
}
