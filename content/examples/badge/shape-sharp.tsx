import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Checkbox } from "@/components/okui/checkbox";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `data-ok-shape` on any element sets the radius of everything below it. The badge reads
// `--ok-radius-badge`: square corners.
export default function BadgeShapeSharpExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div data-ok-shape="sharp" className="flex flex-wrap items-center gap-3">
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="secondary">Outline</Badge>
      <Badge variant="success">Success</Badge>
      <Button size="sm">Button</Button>
      <Checkbox
        onCheckedChange={outcome} // @outcome
        aria-label="Checkbox"
        defaultChecked
      />
    </div>
  );
}
