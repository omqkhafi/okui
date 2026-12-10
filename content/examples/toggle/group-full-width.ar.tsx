import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// fullWidth fills the container, and the items share it equally.
export default function ToggleGroupFullWidthExample() {
  return (
    <div className="w-full max-w-md">
      <ToggleGroup
        fullWidth
        variant="outline"
        spacing={0}
        aria-label="الفوترة"
        defaultValue={["yearly"]}
        deselectable={false}
      >
        <ToggleGroupItem value="monthly">شهري</ToggleGroupItem>
        <ToggleGroupItem value="yearly">سنوي</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
