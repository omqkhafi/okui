import { Icon } from "@/components/okui/icon";
import { UrlInput } from "@/components/okui/url-input";
import { GlobeIcon } from "@/lib/okui/icons/globe";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputUrlIconCustomExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <UrlInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="الموقع الإلكتروني"
        icon={<Icon icon={GlobeIcon} />}
        placeholder="example.com"
      />
    </div>
  );
}
