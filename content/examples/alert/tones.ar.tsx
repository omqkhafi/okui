import { Alert, AlertDescription, AlertTitle } from "@/components/okui/alert";

export default function AlertTonesExample() {
  return (
    <div className="flex w-xl max-w-full flex-col gap-3">
      <Alert>
        <AlertTitle>تم حفظ المسودة</AlertTitle>
        <AlertDescription>تبقى تعديلاتك على هذا الجهاز إلى أن تنشرها.</AlertDescription>
      </Alert>
      <Alert tone="info">
        <AlertTitle>يتوفر إصدار جديد</AlertTitle>
        <AlertDescription>أعد تحميل الصفحة للحصول على آخر التحسينات.</AlertDescription>
      </Alert>
      <Alert tone="success">
        <AlertTitle>تم استلام الدفعة</AlertTitle>
        <AlertDescription>وُسمت الفاتورة مدفوعة وأُرسل الإيصال.</AlertDescription>
      </Alert>
      <Alert tone="warning">
        <AlertTitle>بطاقتك توشك على الانتهاء</AlertTitle>
        <AlertDescription>حدّث وسيلة الدفع قبل الأول من مارس لتتجنب انقطاع الخدمة.</AlertDescription>
      </Alert>
      <Alert tone="destructive">
        <AlertTitle>فشلت المزامنة</AlertTitle>
        <AlertDescription>تعذّر الوصول إلى الخادم. تعديلاتك محفوظة على جهازك.</AlertDescription>
      </Alert>
    </div>
  );
}
