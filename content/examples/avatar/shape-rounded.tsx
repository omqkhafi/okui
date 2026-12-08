import { Avatar } from "@/components/okui/avatar";

// `rounded` uses the radius of controls, `--ok-radius-control`, so it matches a Button beside it.
export default function AvatarShapeRoundedExample() {
  return (
    <div className="flex items-center gap-4">
      <Avatar size="lg" name="Ada Lovelace" />
      <Avatar size="lg" shape="rounded" name="Ada Lovelace" />
    </div>
  );
}
