import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Confirmation } from "@/components/okui/confirmation";

// يجعل `destructive` زر السماح مدمِّرًا. وبعد الجواب تصير `state` هي `approved` أو `denied`.
export default function ConfirmationStatesExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>الحالات</CardTitle>
        <CardDescription>السؤال، والسؤال عن شيء لا يُتراجع عنه، والأجوبة محفوظة سطرًا.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Confirmation variant="bare" name="read_file" description="يقرأ الملف notes.md." always />
        <Confirmation
          variant="bare"
          name="delete_files"
          description="يزيل كل ملف في dist/. ولا يمكن التراجع عن ذلك."
          destructive
        />
        <Confirmation name="read_file" state="approved" />
        <Confirmation name="read_file" state="approved" scope="always" />
        <Confirmation name="delete_files" state="denied" />
      </CardContent>
    </Card>
  );
}
