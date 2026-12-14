import { Button } from "@/components/okui/button";
import { Loader } from "@/components/okui/loader";

// نص هذا الزر نفسه يقول ما يحدث، فيأخذ المؤشر داخله `aria-hidden`: لا دور له ولا تسمية،
// ولا يُقال شيء مرتين. و`size="sm"` يطابق الأيقونة بقياس ١٦ بكسل.
export default function LoaderButtonExample() {
  return (
    <Button variant="secondary" disabled>
      <Loader size="sm" aria-hidden="true" data-icon="inline-start" />
      جارٍ الحفظ
    </Button>
  );
}
