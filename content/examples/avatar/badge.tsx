import { Avatar, AvatarBadge } from "@/components/okui/avatar";

// The dot is at the bottom corner at the inline end, with a ring in the color of the page. `label`
// is its text alternative; the color is a class.
export default function AvatarBadgeExample() {
  return (
    <div className="flex items-center gap-6">
      <Avatar size="lg" name="Ada Lovelace">
        <AvatarBadge label="Online" />
      </Avatar>
      <Avatar size="lg" name="Grace Hopper">
        <AvatarBadge label="Away" className="bg-warning" />
      </Avatar>
      <Avatar size="lg" name="Linus Torvalds">
        <AvatarBadge label="Offline" className="bg-muted-foreground" />
      </Avatar>
    </div>
  );
}
