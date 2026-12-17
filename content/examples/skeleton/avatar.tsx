import { Skeleton } from "@/components/okui/skeleton";

// On an `avatar` or a `circle`, `size` is a square of an Avatar token (24, 32, 40, 56 px). `shape` is
// the radius: `avatar` follows the shape presets like an Avatar, `circle` is always round, `control`
// is a field's, and its `size` is a rung of the control ladder (the height; the width is yours).
export default function SkeletonAvatarExample() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Skeleton shape="avatar" size="sm" />
        <Skeleton shape="avatar" size="md" />
        <Skeleton shape="avatar" size="lg" />
        <Skeleton shape="avatar" size="xl" />
      </div>
      <div className="flex items-center gap-3">
        <Skeleton shape="circle" size="lg" />
        <Skeleton size="lg" className="w-24" />
        <Skeleton shape="circle" className="h-10 w-24" />
      </div>
    </div>
  );
}
