import { PasswordInput } from "@/components/okui/password-input";

export default function InputPasswordGenerateOwnExample() {
  return (
    <div className="w-full max-w-xs">
      <PasswordInput
        fullWidth
        aria-label="Password"
        placeholder="Password"
        generate={{ length: 24, symbols: false }}
      />
    </div>
  );
}
