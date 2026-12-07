import { Button } from "@/components/okui/button";

export default function ButtonFocusableWhenDisabledExample() {
  return (
    <div className="flex items-center gap-3">
      <Button disabled focusableWhenDisabled aria-describedby="publish-hint">
        Publish
      </Button>
      <p id="publish-hint" className="text-sm text-muted-foreground">
        Add a title to publish.
      </p>
    </div>
  );
}
