import { Alert, AlertDescription, AlertTitle } from "@/components/okui/alert";

export default function AlertVariantsExample() {
  return (
    <div className="flex w-xl max-w-full flex-col gap-3">
      <Alert tone="warning" variant="soft">
        <AlertTitle>Soft, the default</AlertTitle>
        <AlertDescription>Storage is 90% full. Remove files or upgrade your plan.</AlertDescription>
      </Alert>
      <Alert tone="warning" variant="outline">
        <AlertTitle>Outline</AlertTitle>
        <AlertDescription>Storage is 90% full. Remove files or upgrade your plan.</AlertDescription>
      </Alert>
      <Alert tone="warning" variant="solid">
        <AlertTitle>Solid</AlertTitle>
        <AlertDescription>Storage is 90% full. Remove files or upgrade your plan.</AlertDescription>
      </Alert>
    </div>
  );
}
