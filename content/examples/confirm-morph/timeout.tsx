import { ConfirmMorph } from "@/components/okui/confirm-morph";

// An unanswered question goes back to rest after `timeout`. The bar counts it down, and waits while
// the pointer rests on the control. `timeout={false}` keeps the question until it is answered.
export default function ConfirmMorphTimeoutExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ConfirmMorph
        variant="outline"
        timeout={4000}
        timeoutProgress
        label="Sign out (4 s)"
        prompt="Sign out of every device?"
      />
      <ConfirmMorph
        variant="outline"
        timeout={false}
        label="Sign out (no timeout)"
        prompt="Sign out of every device?"
      />
    </div>
  );
}
