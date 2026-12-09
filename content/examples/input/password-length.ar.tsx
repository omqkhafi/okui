import { PasswordInput } from "@/components/okui/password-input";

export default function InputPasswordLengthExample() {
  return (
    <div className="w-full max-w-xs">
      <PasswordInput
        fullWidth
        aria-label="كلمة المرور"
        placeholder="كلمة المرور"
        rules={["length"]}
        minLength={12}
      />
    </div>
  );
}
