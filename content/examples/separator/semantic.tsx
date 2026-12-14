import { Button } from "@/components/okui/button";
import { Separator } from "@/components/okui/separator";

// Both modes in one place. The "or" says the two ways are separate, so its lines are decorative,
// which is the default. The line between the sections says there is a boundary, so it is announced.
export default function SeparatorSemanticExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6 text-sm">
      <div className="flex flex-col gap-3">
        <Button>Sign in with a passkey</Button>
        <div className="flex items-center gap-3 text-muted-foreground">
          <Separator />
          <span>or</span>
          <Separator />
        </div>
        <Button variant="secondary">Email me a link</Button>
      </div>
      <section aria-label="Plan">
        <p className="font-medium">Plan</p>
        <p className="text-muted-foreground">Pro, renews on December 1.</p>
        <Separator decorative={false} className="my-3" />
        <p className="font-medium">Seats</p>
        <p className="text-muted-foreground">8 of 10 in use.</p>
      </section>
    </div>
  );
}
