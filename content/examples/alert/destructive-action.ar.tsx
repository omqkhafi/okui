import {
  Alert,
  AlertAction,
  AlertActions,
  AlertDescription,
  AlertTitle,
} from "@/components/okui/alert";

export default function AlertDestructiveActionExample() {
  return (
    <Alert tone="destructive" variant="outline" className="w-xl max-w-full">
      <AlertTitle>سيُحذف هذا المشروع</AlertTitle>
      <AlertDescription>تُزال ملفاته وأعضاؤه وسجله إزالة نهائية.</AlertDescription>
      <AlertActions>
        <AlertAction variant="destructive">حذف المشروع</AlertAction>
        <AlertAction>الإبقاء عليه</AlertAction>
      </AlertActions>
    </Alert>
  );
}
