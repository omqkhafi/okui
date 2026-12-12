import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputSearchIconOffExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        type="search"
        icon={false}
        aria-label="Search"
        placeholder="Search the docs"
      />
    </div>
  );
}
