import { Button, ButtonGroup } from "@/components/okui/button";

export default function ButtonGroupNestedExample() {
  return (
    <ButtonGroup aria-label="الصفحات">
      <ButtonGroup aria-label="السابقة">
        <Button variant="outline">1</Button>
        <Button variant="outline">2</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="التالية">
        <Button variant="outline">3</Button>
        <Button variant="outline">4</Button>
      </ButtonGroup>
    </ButtonGroup>
  );
}
