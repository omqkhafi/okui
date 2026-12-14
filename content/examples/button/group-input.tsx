import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { SearchIcon } from "@/lib/okui/icons/search";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function ButtonGroupInputExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ButtonGroup aria-label="Search">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        type="search"
        aria-label="Search the docs"
        placeholder="Search"
      />
      <Button variant="secondary" size="icon" aria-label="Search">
        <Icon icon={SearchIcon} />
      </Button>
    </ButtonGroup>
  );
}
