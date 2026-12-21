import { UrlInput } from "@/components/okui/url-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputUrlOpenExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <UrlInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="Website"
        openable
        defaultValue="example.com"
        placeholder="example.com"
      />
    </div>
  );
}
