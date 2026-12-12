import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputUrlOpenExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        type="url"
        aria-label="Website"
        openable
        defaultValue="example.com"
        placeholder="example.com"
      />
    </div>
  );
}
