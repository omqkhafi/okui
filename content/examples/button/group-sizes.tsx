import { Button, ButtonGroup } from "@/components/okui/button";

export default function ButtonGroupSizesExample() {
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <ButtonGroup aria-label="Small answer">
        <Button size="sm" variant="secondary">
          Decline
        </Button>
        <Button size="sm">Accept</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Large answer">
        <Button size="lg" variant="secondary">
          Decline
        </Button>
        <Button size="lg">Accept</Button>
      </ButtonGroup>
      <ButtonGroup fullWidth aria-label="Full width answer">
        <Button variant="secondary">Decline</Button>
        <Button>Accept</Button>
      </ButtonGroup>
    </div>
  );
}
