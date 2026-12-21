import { EmailInput } from "@/components/okui/email-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputEmailDomainsAddExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <EmailInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="البريد الإلكتروني"
        placeholder="name@example.com"
        addDomains={["company.com"]}
      />
    </div>
  );
}
