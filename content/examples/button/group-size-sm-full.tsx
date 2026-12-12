import { Button, ButtonGroup } from "@/components/okui/button";

export default function ButtonGroupSizeSmFullExample() {
  return (
    <div className="w-full">
      <ButtonGroup fullWidth aria-label="Small range">
        <Button variant="outline" size="sm">
          Day
        </Button>
        <Button variant="outline" size="sm">
          Week
        </Button>
        <Button variant="outline" size="sm">
          Month
        </Button>
      </ButtonGroup>
    </div>
  );
}
