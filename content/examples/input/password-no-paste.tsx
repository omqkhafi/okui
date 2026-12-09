import { PasswordInput } from "@/components/okui/password-input";

export default function InputPasswordNoPasteExample() {
  return (
    <div className="w-full max-w-xs">
      <PasswordInput fullWidth aria-label="Password" placeholder="Password" allowPaste={false} />
    </div>
  );
}
