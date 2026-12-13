import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { FilterIcon } from "@/lib/okui/icons/filter";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputSearchIconCustomExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        type="search"
        icon={<Icon icon={FilterIcon} />}
        aria-label="Search"
        placeholder="Search the docs"
      />
    </div>
  );
}
