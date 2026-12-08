import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Checkbox } from "@/components/okui/checkbox";

// `data-ok-shape` on any element sets the radius of everything below it. The badge reads
// `--ok-radius-badge`: a full pill, which is also the default.
export default function BadgeShapePillExample() {
  return (
    <div data-ok-shape="pill" className="flex flex-wrap items-center gap-3">
      <Badge>افتراضية</Badge>
      <Badge variant="secondary">ثانوية</Badge>
      <Badge variant="outline">بإطار</Badge>
      <Badge variant="success">نجاح</Badge>
      <Button size="sm">زر</Button>
      <Checkbox aria-label="خانة اختيار" defaultChecked />
    </div>
  );
}
