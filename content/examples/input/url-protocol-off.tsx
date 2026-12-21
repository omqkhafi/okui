import { UrlInput } from "@/components/okui/url-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputUrlProtocolOffExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <UrlInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="Website"
        protocol={false}
        placeholder="example.com"
      />
    </div>
  );
}
