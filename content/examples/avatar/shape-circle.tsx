import { Avatar } from "@/components/okui/avatar";

// `circle` is always fully round. The page here is set to `sharp`, which squares the default.
export default function AvatarShapeCircleExample() {
  return (
    <div data-ok-shape="sharp" className="flex items-center gap-4">
      <Avatar size="lg" name="Ada Lovelace" />
      <Avatar size="lg" shape="circle" name="Ada Lovelace" />
    </div>
  );
}
