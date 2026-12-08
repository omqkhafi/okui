import { Loader } from "@/components/okui/loader";

// التسمية مخفية عن العين ويقرؤها قارئ الشاشة. وهي «جارٍ التحميل» ما لم تحدد غيرها.
export default function LoaderLabelExample() {
  return <Loader label="جارٍ حفظ التعديلات" />;
}
