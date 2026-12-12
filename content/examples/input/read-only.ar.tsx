import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputReadOnlyExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="رقم الطلب"
        readOnly
        defaultValue="OK-2041"
      />
    </div>
  );
}
