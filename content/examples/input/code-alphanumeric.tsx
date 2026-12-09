import { CodeInput } from "@/components/okui/code-input";

export default function InputCodeAlphanumericExample() {
  return (
    <CodeInput
      aria-label="Verification code"
      length={8}
      groups={[4, 4]}
      pattern="alphanumeric"
      uppercase
    />
  );
}
