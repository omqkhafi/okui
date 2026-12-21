import { Icon } from "@/components/okui/icon";
import { SearchInput } from "@/components/okui/search-input";
import { FilterIcon } from "@/lib/okui/icons/filter";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputSearchIconCustomExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <SearchInput
        onValueChange={outcome} // @outcome
        fullWidth
        icon={<Icon icon={FilterIcon} />}
        aria-label="Search"
        placeholder="Search the docs"
      />
    </div>
  );
}
