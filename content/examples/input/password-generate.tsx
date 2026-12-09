import { PasswordInput } from "@/components/okui/password-input";

export default function InputPasswordGenerateExample() {
  return (
    <div className="w-full max-w-xs">
      <PasswordInput
        fullWidth
        aria-label="Password"
        placeholder="Password"
        generate
        copyable
        strength
      />
    </div>
  );
}
