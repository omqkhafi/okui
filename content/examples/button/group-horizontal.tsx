import { Button, ButtonGroup } from "@/components/okui/button";

export default function ButtonGroupHorizontalExample() {
  return (
    <ButtonGroup aria-label="Range">
      <Button variant="outline">Day</Button>
      <Button variant="outline">Week</Button>
      <Button variant="outline">Month</Button>
    </ButtonGroup>
  );
}
