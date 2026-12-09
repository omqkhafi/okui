import { PasswordInput } from "@/components/okui/password-input";

export default function InputTypePasswordExample() {
  return (
    <div className="w-full max-w-xs">
      <PasswordInput fullWidth aria-label="كلمة المرور" placeholder="كلمة المرور" />
    </div>
  );
}
