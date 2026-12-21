import { EmailInput } from "@/components/okui/email-input";
import { Input } from "@/components/okui/input";
import { UrlInput } from "@/components/okui/url-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputAlwaysLeftAutoExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-80 flex-col gap-2">
      <EmailInput
        onValueChange={(value) => outcome(value, "Email")} // @outcome
        aria-label="Email"
        placeholder="name@example.com"
      />
      <Input
        onValueChange={(value) => outcome(value, "Phone")} // @outcome
        type="tel"
        aria-label="Phone"
        placeholder="+966 5X XXX XXXX"
      />
      <UrlInput
        onValueChange={(value) => outcome(value, "Website")} // @outcome
        aria-label="Website"
        placeholder="https://example.com"
      />
    </div>
  );
}
