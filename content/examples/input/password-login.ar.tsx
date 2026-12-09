import { PasswordInput } from "@/components/okui/password-input";

export default function InputPasswordLoginExample() {
  return (
    <div className="w-full max-w-xs">
      <PasswordInput
        fullWidth
        aria-label="كلمة المرور"
        placeholder="كلمة المرور"
        purpose="login"
        name="password"
      />
    </div>
  );
}
