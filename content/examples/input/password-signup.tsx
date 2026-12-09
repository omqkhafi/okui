import { PasswordInput } from "@/components/okui/password-input";

export default function InputPasswordSignupExample() {
  return (
    <div className="w-full max-w-xs">
      <PasswordInput
        fullWidth
        aria-label="Password"
        placeholder="Password"
        purpose="signup"
        name="new-password"
      />
    </div>
  );
}
