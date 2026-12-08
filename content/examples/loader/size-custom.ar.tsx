import { Loader } from "@/components/okui/loader";

// أي حجم آخر هو `--ok-loader-size`، على المؤشر أو على أحد آبائه.
export default function LoaderSizeCustomExample() {
  return (
    <div className="flex items-center gap-6">
      <Loader className="[--ok-loader-size:40px]" />
      <Loader variant="dots" className="[--ok-loader-size:40px]" />
      <Loader variant="bars" className="[--ok-loader-size:40px]" />
    </div>
  );
}
