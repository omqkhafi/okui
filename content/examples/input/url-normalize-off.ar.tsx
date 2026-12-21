import { UrlInput } from "@/components/okui/url-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputUrlNormalizeOffExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <UrlInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="الموقع الإلكتروني"
        normalize={false}
        placeholder="example.com"
      />
    </div>
  );
}
