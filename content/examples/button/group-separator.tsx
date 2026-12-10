import { Button, ButtonGroup, ButtonGroupSeparator } from "@/components/okui/button";

export default function ButtonGroupSeparatorExample() {
  return (
    <ButtonGroup aria-label="Reply">
      <Button variant="secondary">Reply</Button>
      <ButtonGroupSeparator />
      <Button variant="secondary">Reply all</Button>
    </ButtonGroup>
  );
}
