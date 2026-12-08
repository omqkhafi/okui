import { Button, ButtonGroup } from "@/components/okui/button";

export default function ButtonGroupSizeLgExample() {
  return (
    <ButtonGroup aria-label="نطاق كبير">
      <Button variant="outline" size="lg">
        يوم
      </Button>
      <Button variant="outline" size="lg">
        أسبوع
      </Button>
      <Button variant="outline" size="lg">
        شهر
      </Button>
    </ButtonGroup>
  );
}
