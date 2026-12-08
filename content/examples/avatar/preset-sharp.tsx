import { Avatar } from "@/components/okui/avatar";
import { Card, CardContent } from "@/components/okui/card";

// `data-ok-shape` on any element sets the radius of everything below it. In `sharp` an avatar has
// square corners.
export default function AvatarPresetSharpExample() {
  return (
    <div data-ok-shape="sharp" className="flex items-center gap-4">
      <Avatar size="lg" name="Ada Lovelace" />
      <Card size="sm" className="w-40">
        <CardContent>Card</CardContent>
      </Card>
    </div>
  );
}
