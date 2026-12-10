import { Alert, AlertDescription, AlertTitle } from "@/components/okui/alert";

export default function AlertTonesExample() {
  return (
    <div className="flex w-xl max-w-full flex-col gap-3">
      <Alert>
        <AlertTitle>Draft saved</AlertTitle>
        <AlertDescription>Your changes stay on this device until you publish.</AlertDescription>
      </Alert>
      <Alert tone="info">
        <AlertTitle>New version available</AlertTitle>
        <AlertDescription>Reload the page to get the latest improvements.</AlertDescription>
      </Alert>
      <Alert tone="success">
        <AlertTitle>Payment received</AlertTitle>
        <AlertDescription>The invoice was marked as paid and a receipt was sent.</AlertDescription>
      </Alert>
      <Alert tone="warning">
        <AlertTitle>Card expires soon</AlertTitle>
        <AlertDescription>
          Update your payment method before March 1 to avoid interruption.
        </AlertDescription>
      </Alert>
      <Alert tone="destructive">
        <AlertTitle>Sync failed</AlertTitle>
        <AlertDescription>
          We could not reach the server. Your changes are saved locally.
        </AlertDescription>
      </Alert>
    </div>
  );
}
