import { Avatar } from "@/components/okui/avatar";
import { Card, CardContent } from "@/components/okui/card";

// `data-ok-shape` on any element sets the radius of everything below it. In `rounded` an avatar has
// the corner of controls.
export default function AvatarPresetRoundedExample() {
  return (
    <div data-ok-shape="rounded" className="flex items-center gap-4">
      <Avatar size="lg" name="نورة العتيبي" />
      <Card size="sm" className="w-40">
        <CardContent>بطاقة</CardContent>
      </Card>
    </div>
  );
}
