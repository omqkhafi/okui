import { Notification03Icon } from "@hugeicons/core-free-icons";

import { Alert, AlertDescription, AlertTitle } from "@/components/okui/alert";
import { Icon } from "@/components/okui/icon";

export default function AlertIconExample() {
  return (
    <div className="flex w-xl max-w-full flex-col gap-3">
      <Alert tone="info" icon={<Icon icon={Notification03Icon} />}>
        <AlertTitle>أيقونة من اختيارك</AlertTitle>
        <AlertDescription>يبقى النوع يلوّن الحافة والخلفية.</AlertDescription>
      </Alert>
      <Alert tone="info" icon={false}>
        <AlertTitle>بلا أيقونة</AlertTitle>
        <AlertDescription>يبقى النوع يلوّن الحافة والخلفية.</AlertDescription>
      </Alert>
      <Alert tone="info" iconAlign="center">
        <AlertTitle>الأيقونة في المنتصف</AlertTitle>
        <AlertDescription>
          مع iconAlign="center" تقع الأيقونة في منتصف التنبيه كله، وهذا يناسب النص الذي يمتد على عدة
          أسطر.
        </AlertDescription>
      </Alert>
    </div>
  );
}
