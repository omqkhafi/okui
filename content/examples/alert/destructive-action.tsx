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
      <AlertTitle>This project will be deleted</AlertTitle>
      <AlertDescription>Its files, members and history are removed for good.</AlertDescription>
      <AlertActions>
        <AlertAction variant="destructive">Delete project</AlertAction>
        <AlertAction>Keep it</AlertAction>
      </AlertActions>
    </Alert>
  );
}
