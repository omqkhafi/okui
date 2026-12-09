import { PasswordInput } from "@/components/okui/password-input";

export default function InputPasswordRulesExample() {
  return (
    <div className="w-full max-w-xs">
      <PasswordInput
        fullWidth
        aria-label="Password"
        placeholder="Password"
        rules={["length", "lower", "upper", "number", "symbol"]}
      />
    </div>
  );
}
