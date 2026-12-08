import { Avatar, AvatarBadge } from "@/components/okui/avatar";

// The dot is at the bottom corner at the inline end, with a ring in the color of the page. `label`
// is its text alternative; the color is a class.
export default function AvatarBadgeExample() {
  return (
    <div className="flex items-center gap-6">
      <Avatar size="lg" name="نورة العتيبي">
        <AvatarBadge label="متصل" />
      </Avatar>
      <Avatar size="lg" name="الجوهرة الشمري">
        <AvatarBadge label="بعيد" className="bg-warning" />
      </Avatar>
      <Avatar size="lg" name="عبد الله القحطاني">
        <AvatarBadge label="غير متصل" className="bg-muted-foreground" />
      </Avatar>
    </div>
  );
}
