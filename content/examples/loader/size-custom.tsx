import { Loader } from "@/components/okui/loader";

// Any other size is `--ok-loader-size`, on the Loader or on a parent.
export default function LoaderSizeCustomExample() {
  return (
    <div className="flex items-center gap-6">
      <Loader className="[--ok-loader-size:40px]" />
      <Loader variant="dots" className="[--ok-loader-size:40px]" />
      <Loader variant="bars" className="[--ok-loader-size:40px]" />
    </div>
  );
}
