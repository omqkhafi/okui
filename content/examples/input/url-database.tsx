import { UrlInput } from "@/components/okui/url-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputUrlDatabaseExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <UrlInput
        onValueChange={outcome} // @outcome
        fullWidth
        protocols="database"
        aria-label="Connection string"
        placeholder="postgres://user:pass@host:5432/db"
      />
    </div>
  );
}
