import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Checkbox } from "@/components/okui/checkbox";
import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Controls and badges are fully round; surfaces get twice the radius. One attribute on a wrapper changes the radius of everything inside it.
export default function FoundationPillShapeExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div data-ok-shape="pill" className="flex w-full max-w-sm flex-col gap-4">
      <Input
        onValueChange={(value) => outcome(value, "Search")} // @outcome
        fullWidth
        aria-label="Search"
        placeholder="Search"
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button>Save</Button>
        <Button variant="outline">Cancel</Button>
        <Badge variant="success">Paid</Badge>
      </div>
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "checkbox")} // @outcome
          defaultChecked
        />
        Keep me signed in
      </Label>
    </div>
  );
}
