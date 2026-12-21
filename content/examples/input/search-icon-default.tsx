import { SearchInput } from "@/components/okui/search-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputSearchIconDefaultExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <SearchInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="Search"
        placeholder="Search the docs"
      />
    </div>
  );
}
