import { Button } from "@/components/okui/button";

export default function ButtonFocusableWhenDisabledExample() {
  return (
    <div className="flex items-center gap-3">
      <Button disabled focusableWhenDisabled aria-describedby="publish-hint">
        نشر
      </Button>
      <p id="publish-hint" className="text-sm text-muted-foreground">
        أضف عنوانًا لتتمكن من النشر.
      </p>
    </div>
  );
}
