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
        <AlertTitle>Your card expires soon</AlertTitle>
        <AlertDescription>Update your payment method before March 1.</AlertDescription>
        <AlertActions>
          <AlertAction>Update card</AlertAction>
          <AlertAction variant="ghost">Remind me later</AlertAction>
        </AlertActions>
      </Alert>
      <Alert tone="info">
        <AlertTitle>Report ready</AlertTitle>
        <AlertDescription>The March summary is ready to read.</AlertDescription>
        <AlertActions placement="end">
          <AlertAction>View report</AlertAction>
        </AlertActions>
      </Alert>
      <Alert tone="destructive">
        <AlertTitle>Upload failed</AlertTitle>
        <AlertDescription>The file could not be sent.</AlertDescription>
        <AlertActions placement="end" orientation="vertical">
          <AlertAction variant="default">Try again</AlertAction>
          <AlertAction render={<a href="#support" />}>Contact support</AlertAction>
        </AlertActions>
      </Alert>
    </div>
  );
}
