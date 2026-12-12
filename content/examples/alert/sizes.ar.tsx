import { Alert, AlertDescription, AlertTitle } from "@/components/okui/alert";

export default function AlertSizesExample() {
  return (
    <div className="flex w-xl max-w-full flex-col gap-3">
      <Alert tone="info" size="sm">
        <AlertTitle>صغير</AlertTitle>
        <AlertDescription>تتدرج المسافات والنص والأيقونة معًا.</AlertDescription>
      </Alert>
      <Alert tone="info">
        <AlertTitle>افتراضي</AlertTitle>
        <AlertDescription>تتدرج المسافات والنص والأيقونة معًا.</AlertDescription>
      </Alert>
      <Alert tone="info" size="lg">
        <AlertTitle>كبير</AlertTitle>
        <AlertDescription>تتدرج المسافات والنص والأيقونة معًا.</AlertDescription>
      </Alert>
    </div>
  );
}
