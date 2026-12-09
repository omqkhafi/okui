import { PasswordInput } from "@/components/okui/password-input";

export default function InputPasswordRulesExample() {
  return (
    <div className="w-full max-w-xs">
      <PasswordInput
        fullWidth
        aria-label="كلمة المرور"
        placeholder="كلمة المرور"
        rules={["length", "lower", "upper", "number", "symbol"]}
      />
    </div>
  );
}
