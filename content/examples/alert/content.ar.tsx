import { Alert, AlertDescription, AlertTitle } from "@/components/okui/alert";

export default function AlertContentExample() {
  return (
    <div className="flex w-xl max-w-full flex-col gap-3">
      <Alert tone="info">
        <AlertTitle>اكتمل ملفك الشخصي بنسبة 80٪</AlertTitle>
      </Alert>
      <Alert tone="info">
        <AlertDescription>تُرسل الفواتير في الأول من كل شهر.</AlertDescription>
      </Alert>
      <Alert tone="warning">
        <AlertTitle>قبل أن تنشر</AlertTitle>
        <AlertDescription>
          <p>أصلح هذه الملاحظات ليرى القرّاء الصفحة كما تريد:</p>
          <ul>
            <li>أضف صورة غلاف.</li>
            <li>اكتب ملخصًا قصيرًا.</li>
            <li>اختر تصنيفًا واحدًا على الأقل.</li>
          </ul>
        </AlertDescription>
      </Alert>
    </div>
  );
}
