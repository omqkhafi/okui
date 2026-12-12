import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { useOutcome } from "@/docs/outcome"; // @outcome

// fullWidth fills the container, and the items share it equally.
export default function ToggleGroupFullWidthExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-md">
      <ToggleGroup
        onValueChange={outcome} // @outcome
        fullWidth
        variant="outline"
        spacing={0}
        aria-label="Billing"
        defaultValue={["yearly"]}
        deselectable={false}
      >
        <ToggleGroupItem value="monthly">Monthly</ToggleGroupItem>
        <ToggleGroupItem value="yearly">Yearly</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
