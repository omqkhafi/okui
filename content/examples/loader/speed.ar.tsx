import { Loader } from "@/components/okui/loader";

// `speed` بالثواني للدورة الواحدة: ٠٫٦ و١ و٢. والمؤشر الدائري بلا `speed` يدور كما يدور مؤشر الزر.
export default function LoaderSpeedExample() {
  return (
    <div className="flex items-center gap-6">
      <Loader variant="dots" speed={0.6} />
      <Loader variant="dots" speed={1} />
      <Loader variant="dots" speed={2} />
    </div>
  );
}
