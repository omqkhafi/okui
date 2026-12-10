import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// fullWidth fills the container, and the items share it equally.
export default function ToggleGroupFullWidthExample() {
  return (
    <div className="w-full max-w-md">
      <ToggleGroup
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
