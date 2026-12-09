import { PasswordInput } from "@/components/okui/password-input";

export default function InputPasswordMinStrengthExample() {
  return (
    <div className="w-full max-w-xs">
      <PasswordInput
        fullWidth
        aria-label="Password"
        placeholder="Password"
        strength
        minStrength={3}
      />
    </div>
  );
}
