import { CodeInput } from "@/components/okui/code-input";

export default function InputCodeSizesExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      {(["xs", "sm", "default", "lg", "xl", "2xl"] as const).map((size) => (
        <CodeInput
          key={size}
          aria-label="Verification code"
          size={size}
          length={4}
          defaultValue="1234"
        />
      ))}
    </div>
  );
}
