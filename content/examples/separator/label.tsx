import { Button } from "@/components/okui/button";
import { Separator } from "@/components/okui/separator";

// `label` puts words in the line. The lines on each side are decorative and the words are text.
export default function SeparatorLabelExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Button>Sign in with a passkey</Button>
      <Separator label="or" />
      <Button variant="secondary">Email me a link</Button>
    </div>
  );
}
