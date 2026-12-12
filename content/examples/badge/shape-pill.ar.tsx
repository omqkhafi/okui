import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Checkbox } from "@/components/okui/checkbox";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `data-ok-shape` on any element sets the radius of everything below it. The badge reads
// `--ok-radius-badge`: a full pill, which is also the default.
export default function BadgeShapePillExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div data-ok-shape="pill" className="flex flex-wrap items-center gap-3">
      <Badge>افتراضية</Badge>
      <Badge variant="secondary">ثانوية</Badge>
      <Badge variant="outline">بإطار</Badge>
      <Badge variant="success">نجاح</Badge>
      <Button size="sm">زر</Button>
      <Checkbox
        onCheckedChange={outcome} // @outcome
        aria-label="خانة اختيار"
        defaultChecked
      />
    </div>
  );
}
