import { InputGroup } from "@/components/okui/input";
import { SearchInput } from "@/components/okui/search-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputGroupIconStartExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <InputGroup fullWidth>
        <SearchInput
          onValueChange={outcome} // @outcome
          aria-label="Search"
          placeholder="Search"
        />
      </InputGroup>
    </div>
  );
}
