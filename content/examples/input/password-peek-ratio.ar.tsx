import { PasswordInput } from "@/components/okui/password-input";

export default function InputPasswordPeekRatioExample() {
  return (
    <div className="w-full max-w-xs">
      <PasswordInput
        fullWidth
        aria-label="كلمة المرور"
        placeholder="كلمة المرور"
        peek={0.5}
        defaultValue="correct-horse-9"
      />
    </div>
  );
}
