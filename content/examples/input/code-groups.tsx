import { CodeInput } from "@/components/okui/code-input";

export default function InputCodeGroupsExample() {
  return <CodeInput aria-label="Verification code" groups={[3, 3]} />;
}
