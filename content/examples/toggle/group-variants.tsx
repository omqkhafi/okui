import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

export default function ToggleGroupVariantsExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <ToggleGroup aria-label="Default" defaultValue={["a"]}>
        <ToggleGroupItem value="a">One</ToggleGroupItem>
        <ToggleGroupItem value="b">Two</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup variant="outline" aria-label="Outline" defaultValue={["a"]}>
        <ToggleGroupItem value="a">One</ToggleGroupItem>
        <ToggleGroupItem value="b">Two</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup variant="soft" aria-label="Soft" defaultValue={["a"]}>
        <ToggleGroupItem value="a">One</ToggleGroupItem>
        <ToggleGroupItem value="b">Two</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup variant="solid" aria-label="Solid" defaultValue={["a"]}>
        <ToggleGroupItem value="a">One</ToggleGroupItem>
        <ToggleGroupItem value="b">Two</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
