import { PasswordInput } from "@/components/okui/password-input";

export default function InputPasswordTrimExample() {
  return (
    <div className="w-full max-w-xs">
      <PasswordInput fullWidth aria-label="Password" placeholder="Password" trim />
    </div>
  );
}
