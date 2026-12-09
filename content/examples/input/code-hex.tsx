import { CodeInput } from "@/components/okui/code-input";

export default function InputCodeHexExample() {
  return <CodeInput aria-label="Verification code" pattern={/[0-9A-F]/i} uppercase />;
}
