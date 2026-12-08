import { Loader } from "@/components/okui/loader";

// التسمية «جارٍ التحميل» تأتي من لغة الصفحة، ولا تظهر إلا لقارئ الشاشة.
export default function LoaderVariantSpinnerExample() {
  return <Loader variant="spinner" />;
}
