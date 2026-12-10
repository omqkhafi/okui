import {
  Alert,
  AlertAction,
  AlertActions,
  AlertDescription,
  AlertTitle,
} from "@/components/okui/alert";

export default function AlertActionsExample() {
  return (
    <div className="flex w-xl max-w-full flex-col gap-3">
      <Alert tone="warning">
        <AlertTitle>بطاقتك توشك على الانتهاء</AlertTitle>
        <AlertDescription>حدّث وسيلة الدفع قبل الأول من مارس.</AlertDescription>
        <AlertActions>
          <AlertAction>تحديث البطاقة</AlertAction>
          <AlertAction variant="ghost">ذكّرني لاحقًا</AlertAction>
        </AlertActions>
      </Alert>
      <Alert tone="info">
        <AlertTitle>التقرير جاهز</AlertTitle>
        <AlertDescription>ملخص شهر مارس جاهز للقراءة.</AlertDescription>
        <AlertActions placement="end">
          <AlertAction>عرض التقرير</AlertAction>
        </AlertActions>
      </Alert>
      <Alert tone="destructive">
        <AlertTitle>فشل الرفع</AlertTitle>
        <AlertDescription>تعذّر إرسال الملف.</AlertDescription>
        <AlertActions placement="end" orientation="vertical">
          <AlertAction variant="default">حاول مرة أخرى</AlertAction>
          <AlertAction render={<a href="#support" />}>تواصل مع الدعم</AlertAction>
        </AlertActions>
      </Alert>
    </div>
  );
}
