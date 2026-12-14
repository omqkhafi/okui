import { Button, ButtonGroup } from "@/components/okui/button";

export default function ButtonGroupNestedExample() {
  return (
    <ButtonGroup aria-label="الصفحات">
      <ButtonGroup aria-label="السابقة">
        <Button variant="secondary">1</Button>
        <Button variant="secondary">2</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="التالية">
        <Button variant="secondary">3</Button>
        <Button variant="secondary">4</Button>
      </ButtonGroup>
    </ButtonGroup>
  );
}
