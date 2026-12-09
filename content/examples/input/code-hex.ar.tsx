import { CodeInput } from "@/components/okui/code-input";

export default function InputCodeHexExample() {
  return <CodeInput aria-label="رمز التحقق" pattern={/[0-9A-F]/i} uppercase />;
}
