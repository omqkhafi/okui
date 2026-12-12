import { Button, ButtonGroup } from "@/components/okui/button";

export default function ButtonGroupSizeLgFullExample() {
  return (
    <div className="w-full">
      <ButtonGroup fullWidth aria-label="نطاق كبير">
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
    </div>
  );
}
