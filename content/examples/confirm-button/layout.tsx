import { Button } from "@/components/okui/button";
import { ConfirmButton } from "@/components/okui/confirm-button";

// `reserve` holds the width of the question, so the buttons beside the control stay where they are.
// `fullWidth` fills the container, and the question shares that width.
export default function ConfirmButtonLayoutExample() {
  return (
    <div className="flex w-md max-w-full flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">
          By default it grows and pushes its neighbor.
        </p>
        <div className="flex items-center gap-2">
          <Button variant="secondary">Share</Button>
          <ConfirmButton variant="secondary" label="Delete" prompt="Delete it?" />
          <Button variant="secondary">Export</Button>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">With reserve, nothing moves.</p>
        <div className="flex items-center gap-2">
          <Button variant="secondary">Share</Button>
          <ConfirmButton reserve variant="secondary" label="Delete" prompt="Delete it?" />
          <Button variant="secondary">Export</Button>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">With fullWidth, it fills the container.</p>
        <ConfirmButton fullWidth variant="destructive" label="Delete" prompt="Delete it?" />
      </div>
    </div>
  );
}
