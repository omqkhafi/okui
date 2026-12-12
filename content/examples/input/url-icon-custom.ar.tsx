import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { GlobeIcon } from "@/lib/okui/icons/globe";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputUrlIconCustomExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        type="url"
        aria-label="الموقع الإلكتروني"
        icon={<Icon icon={GlobeIcon} />}
        placeholder="example.com"
      />
    </div>
  );
}
