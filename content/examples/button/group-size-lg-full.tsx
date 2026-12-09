import { Button, ButtonGroup } from "@/components/okui/button";

export default function ButtonGroupSizeLgFullExample() {
  return (
    <div className="w-full">
      <ButtonGroup fullWidth aria-label="Large range">
        <Button variant="outline" size="lg">
          Day
        </Button>
        <Button variant="outline" size="lg">
          Week
        </Button>
        <Button variant="outline" size="lg">
          Month
        </Button>
      </ButtonGroup>
    </div>
  );
}
