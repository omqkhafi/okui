import { Button, ButtonGroup } from "@/components/okui/button";

export default function ButtonGroupSizesExample() {
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <ButtonGroup aria-label="رد صغير">
        <Button size="sm" variant="secondary">
          رفض
        </Button>
        <Button size="sm">قبول</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="رد كبير">
        <Button size="lg" variant="secondary">
          رفض
        </Button>
        <Button size="lg">قبول</Button>
      </ButtonGroup>
      <ButtonGroup fullWidth aria-label="رد بعرض كامل">
        <Button variant="secondary">رفض</Button>
        <Button>قبول</Button>
      </ButtonGroup>
    </div>
  );
}
