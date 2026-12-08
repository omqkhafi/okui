import { Loader } from "@/components/okui/loader";

// التسمية «جارٍ التحميل» تأتي من لغة الصفحة، ولا تظهر إلا لقارئ الشاشة.
export default function LoaderVariantDotsExample() {
  return <Loader variant="dots" />;
}
