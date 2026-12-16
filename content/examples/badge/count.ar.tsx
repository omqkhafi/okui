import { Badge, BadgeCount } from "@/components/okui/badge";

// A child that is only a count is wrapped for you, so its sign stays in front of the digit in
// an RTL page. Use BadgeCount for a count among other text.
export default function BadgeCountExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge>+3</Badge>
      <Badge variant="secondary">{12}</Badge>
      <Badge variant="secondary">99+</Badge>
      <Badge variant="secondary">
        غير مقروء <BadgeCount>+3</BadgeCount>
      </Badge>
    </div>
  );
}
