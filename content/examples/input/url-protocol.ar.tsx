import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputUrlProtocolExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        type="url"
        aria-label="الموقع الإلكتروني"
        placeholder="example.com"
      />
    </div>
  );
}
