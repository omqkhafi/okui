import { Alert, AlertDescription, AlertTitle } from "@/components/okui/alert";

export default function AlertVariantsExample() {
  return (
    <div className="flex w-xl max-w-full flex-col gap-3">
      <Alert tone="warning" variant="soft">
        <AlertTitle>هادئ، وهو الافتراضي</AlertTitle>
        <AlertDescription>المساحة ممتلئة بنسبة 90٪. احذف ملفات أو رقِّ باقتك.</AlertDescription>
      </Alert>
      <Alert tone="warning" variant="outline">
        <AlertTitle>بحافة فقط</AlertTitle>
        <AlertDescription>المساحة ممتلئة بنسبة 90٪. احذف ملفات أو رقِّ باقتك.</AlertDescription>
      </Alert>
      <Alert tone="warning" variant="solid">
        <AlertTitle>معبّأ بلون النوع</AlertTitle>
        <AlertDescription>المساحة ممتلئة بنسبة 90٪. احذف ملفات أو رقِّ باقتك.</AlertDescription>
      </Alert>
    </div>
  );
}
