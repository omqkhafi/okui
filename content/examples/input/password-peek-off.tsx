import { PasswordInput } from "@/components/okui/password-input";

export default function InputPasswordPeekOffExample() {
  return (
    <div className="w-full max-w-xs">
      <PasswordInput
        fullWidth
        aria-label="Password"
        placeholder="Password"
        peek={false}
        defaultValue="correct-horse-9"
      />
    </div>
  );
}
