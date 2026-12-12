import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputUrlDatabaseExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        type="url"
        protocols="database"
        aria-label="Connection string"
        placeholder="postgres://user:pass@host:5432/db"
      />
    </div>
  );
}
