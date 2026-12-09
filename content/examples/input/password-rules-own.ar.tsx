import { PasswordInput } from "@/components/okui/password-input";

export default function InputPasswordRulesOwnExample() {
  return (
    <div className="w-full max-w-xs">
      <PasswordInput
        fullWidth
        aria-label="كلمة المرور"
        placeholder="كلمة المرور"
        rules={["length", { label: "بلا فراغات", test: (password) => !/\s/.test(password) }]}
      />
    </div>
  );
}
