import { Icon } from "@/components/okui/icon";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/okui/input";
import { SearchIcon } from "@/lib/okui/icons/search";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputGroupSizeLgExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <InputGroup fullWidth size="lg">
        <InputGroupInput
          onValueChange={outcome} // @outcome
          aria-label="Search"
          placeholder="Large"
        />
        <InputGroupAddon>
          <Icon icon={SearchIcon} />
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
