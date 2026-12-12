import { Alert, AlertDescription, AlertTitle } from "@/components/okui/alert";

export default function AlertSizesExample() {
  return (
    <div className="flex w-xl max-w-full flex-col gap-3">
      <Alert tone="info" size="sm">
        <AlertTitle>Small</AlertTitle>
        <AlertDescription>The padding, the text and the icon scale together.</AlertDescription>
      </Alert>
      <Alert tone="info">
        <AlertTitle>Default</AlertTitle>
        <AlertDescription>The padding, the text and the icon scale together.</AlertDescription>
      </Alert>
      <Alert tone="info" size="lg">
        <AlertTitle>Large</AlertTitle>
        <AlertDescription>The padding, the text and the icon scale together.</AlertDescription>
      </Alert>
    </div>
  );
}
