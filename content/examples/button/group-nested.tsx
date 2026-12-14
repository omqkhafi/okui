import { Button, ButtonGroup } from "@/components/okui/button";

export default function ButtonGroupNestedExample() {
  return (
    <ButtonGroup aria-label="Pages">
      <ButtonGroup aria-label="Previous">
        <Button variant="secondary">1</Button>
        <Button variant="secondary">2</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Next">
        <Button variant="secondary">3</Button>
        <Button variant="secondary">4</Button>
      </ButtonGroup>
    </ButtonGroup>
  );
}
