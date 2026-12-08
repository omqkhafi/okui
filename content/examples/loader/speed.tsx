import { Loader } from "@/components/okui/loader";

// `speed` is seconds per cycle: 0.6, 1 and 2. A spinner with no `speed` turns like Button's.
export default function LoaderSpeedExample() {
  return (
    <div className="flex items-center gap-6">
      <Loader variant="dots" speed={0.6} />
      <Loader variant="dots" speed={1} />
      <Loader variant="dots" speed={2} />
    </div>
  );
}
