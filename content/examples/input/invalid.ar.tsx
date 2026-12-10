import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputInvalidExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="البريد الإلكتروني"
        type="email"
        aria-invalid="true"
        defaultValue="name@"
      />
    </div>
  );
}
