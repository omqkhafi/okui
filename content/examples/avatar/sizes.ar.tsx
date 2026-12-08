import { Avatar } from "@/components/okui/avatar";

// 24, 32, 40 and 56 px, from the `--ok-avatar-*` tokens.
export default function AvatarSizesExample() {
  return (
    <div className="flex items-center gap-4">
      <Avatar size="sm" name="نورة العتيبي" />
      <Avatar name="نورة العتيبي" />
      <Avatar size="lg" name="نورة العتيبي" />
      <Avatar size="xl" name="نورة العتيبي" />
    </div>
  );
}
