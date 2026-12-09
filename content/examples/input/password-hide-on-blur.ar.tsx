import { PasswordInput } from "@/components/okui/password-input";

export default function InputPasswordHideOnBlurExample() {
  return (
    <div className="w-full max-w-xs">
      <PasswordInput
        fullWidth
        aria-label="كلمة المرور"
        placeholder="كلمة المرور"
        hideOnBlur
        defaultValue="correct-horse"
      />
    </div>
  );
}
