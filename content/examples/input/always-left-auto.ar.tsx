import { EmailInput } from "@/components/okui/email-input";
import { Input } from "@/components/okui/input";
import { UrlInput } from "@/components/okui/url-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputAlwaysLeftAutoExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-80 flex-col gap-2">
      <EmailInput
        onValueChange={(value) => outcome(value, "البريد الإلكتروني")} // @outcome
        aria-label="البريد الإلكتروني"
        placeholder="name@example.com"
      />
      <Input
        onValueChange={(value) => outcome(value, "الهاتف")} // @outcome
        type="tel"
        aria-label="الهاتف"
        placeholder="+966 5X XXX XXXX"
      />
      <UrlInput
        onValueChange={(value) => outcome(value, "الموقع")} // @outcome
        aria-label="الموقع"
        placeholder="https://example.com"
      />
    </div>
  );
}
