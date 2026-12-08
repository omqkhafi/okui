import { Loader } from "@/components/okui/loader";

// ١٦ و٢٤ و٣٢ و٤٨ بكسل، من رموز `--ok-loader-*`.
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
