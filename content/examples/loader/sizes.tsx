import { Loader } from "@/components/okui/loader";

// 16, 24, 32 and 48 px, from the `--ok-loader-*` tokens.
export default function LoaderSizesExample() {
  return (
    <div className="flex items-center gap-6">
      <Loader size="sm" />
      <Loader />
      <Loader size="lg" />
      <Loader size="xl" />
    </div>
  );
}
