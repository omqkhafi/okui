import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputEmailDomainsExcludeExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <Input
        onValueChange={outcome} // @outcome
        type="email"
        fullWidth
        aria-label="البريد الإلكتروني"
        placeholder="name@example.com"
        excludeDomains={["hotmail.com", "yahoo.com"]}
      />
    </div>
  );
}
