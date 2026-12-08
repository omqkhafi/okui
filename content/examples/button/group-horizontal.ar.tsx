import { Button, ButtonGroup } from "@/components/okui/button";

export default function ButtonGroupHorizontalExample() {
  return (
    <ButtonGroup aria-label="النطاق">
      <Button variant="outline">يوم</Button>
      <Button variant="outline">أسبوع</Button>
      <Button variant="outline">شهر</Button>
    </ButtonGroup>
  );
}
