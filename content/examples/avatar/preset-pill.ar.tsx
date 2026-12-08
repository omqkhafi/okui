import { Avatar } from "@/components/okui/avatar";
import { Card, CardContent } from "@/components/okui/card";

// `data-ok-shape` on any element sets the radius of everything below it. In `pill` an avatar has
// a full circle, which is also the default.
export default function AvatarPresetPillExample() {
  return (
    <div data-ok-shape="pill" className="flex items-center gap-4">
      <Avatar size="lg" name="نورة العتيبي" />
      <Card size="sm" className="w-40">
        <CardContent>بطاقة</CardContent>
      </Card>
    </div>
  );
}
