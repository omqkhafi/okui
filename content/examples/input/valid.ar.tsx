import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputValidExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="البريد الإلكتروني"
        type="email"
        data-valid=""
        defaultValue="name@example.com"
      />
    </div>
  );
}
