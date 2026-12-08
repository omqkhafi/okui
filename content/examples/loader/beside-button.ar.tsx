import { Button } from "@/components/okui/button";
import { Loader } from "@/components/okui/loader";

// هذا المؤشر هو نفسه الذي يعرضه الزر المعلّق: الحجم والحد والسرعة. و`size="sm"` هو ١٦ بكسل،
// قياس أيقونة الزر الافتراضي.
export default function LoaderBesideButtonExample() {
  return (
    <div className="flex items-center gap-4">
      <Button state="loading">حفظ</Button>
      <Loader size="sm" />
    </div>
  );
}
