import { Button } from "@/components/okui/button";
import { ConfirmMorph } from "@/components/okui/confirm-morph";

// `reserve` holds the width of the question, so the buttons beside the control stay where they are.
// `fullWidth` fills the container, and the question shares that width.
export default function ConfirmMorphLayoutExample() {
  return (
    <div className="flex w-md max-w-full flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">
          By default it grows and pushes its neighbor.
        </p>
        <div className="flex items-center gap-2">
          <Button variant="outline">Share</Button>
          <ConfirmMorph variant="outline" label="Delete" prompt="Delete it?" />
          <Button variant="outline">Export</Button>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">With reserve, nothing moves.</p>
        <div className="flex items-center gap-2">
          <Button variant="outline">Share</Button>
          <ConfirmMorph reserve variant="outline" label="Delete" prompt="Delete it?" />
          <Button variant="outline">Export</Button>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">With fullWidth, it fills the container.</p>
        <ConfirmMorph fullWidth variant="destructive" label="Delete" prompt="Delete it?" />
      </div>
    </div>
  );
}
