import { Button, ButtonGroup } from "@/components/okui/button";

export default function ButtonGroupVerticalExample() {
  return (
    <ButtonGroup orientation="vertical" aria-label="النطاق">
      <Button variant="outline">يوم</Button>
      <Button variant="outline">أسبوع</Button>
      <Button variant="outline">شهر</Button>
    </ButtonGroup>
  );
}
