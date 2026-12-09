import { PasswordInput } from "@/components/okui/password-input";

export default function InputPasswordPlainExample() {
  return (
    <div className="w-full max-w-xs">
      <PasswordInput fullWidth aria-label="Password" placeholder="Password" revealable={false} />
    </div>
  );
}
