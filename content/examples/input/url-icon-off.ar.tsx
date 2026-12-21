import { UrlInput } from "@/components/okui/url-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputUrlIconOffExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <UrlInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="الموقع الإلكتروني"
        icon={false}
        placeholder="example.com"
      />
    </div>
  );
}
