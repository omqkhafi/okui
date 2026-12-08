import { Avatar } from "@/components/okui/avatar";

// 24, 32, 40 and 56 px, from the `--ok-avatar-*` tokens.
export default function AvatarSizesExample() {
  return (
    <div className="flex items-center gap-4">
      <Avatar size="sm" name="Ada Lovelace" />
      <Avatar name="Ada Lovelace" />
      <Avatar size="lg" name="Ada Lovelace" />
      <Avatar size="xl" name="Ada Lovelace" />
    </div>
  );
}
