import { SkeletonText } from "@/components/okui/skeleton";

// A paragraph of lines. The last one of several is shorter, and each line starts a beat after the
// one above it, so the motion travels down. `lines` is 1 to 10, `size` is the height of a line.
export default function SkeletonTextExample() {
  return (
    <div className="grid w-full max-w-xl grid-cols-1 gap-6 sm:grid-cols-3">
      <SkeletonText />
      <SkeletonText lines={5} lastLineWidth="30%" size="sm" />
      <SkeletonText lines={2} size="lg" stagger={0} />
    </div>
  );
}
