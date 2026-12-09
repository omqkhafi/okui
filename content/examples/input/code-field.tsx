import { Input } from "@/components/okui/input";

export default function InputCodeFieldExample() {
  return (
    <div className="w-full max-w-xs">
      <Input
        fullWidth
        aria-label="Verification code"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        placeholder="123456"
      />
    </div>
  );
}
