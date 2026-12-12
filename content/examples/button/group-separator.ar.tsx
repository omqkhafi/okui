import { Button, ButtonGroup, ButtonGroupSeparator } from "@/components/okui/button";

export default function ButtonGroupSeparatorExample() {
  return (
    <ButtonGroup aria-label="الرد">
      <Button variant="secondary">رد</Button>
      <ButtonGroupSeparator />
      <Button variant="secondary">رد على الجميع</Button>
    </ButtonGroup>
  );
}
