import { Button, ButtonGroup } from "@/components/okui/button";

export default function ButtonGroupSizeSmExample() {
  return (
    <ButtonGroup aria-label="نطاق صغير">
      <Button variant="outline" size="sm">
        يوم
      </Button>
      <Button variant="outline" size="sm">
        أسبوع
      </Button>
      <Button variant="outline" size="sm">
        شهر
      </Button>
    </ButtonGroup>
  );
}
