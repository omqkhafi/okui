import { PasswordInput } from "@/components/okui/password-input";

export default function InputPasswordRulesOwnExample() {
  return (
    <div className="w-full max-w-xs">
      <PasswordInput
        fullWidth
        aria-label="Password"
        placeholder="Password"
        rules={["length", { label: "No spaces", test: (password) => !/\s/.test(password) }]}
      />
    </div>
  );
}
