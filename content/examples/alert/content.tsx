import { Alert, AlertDescription, AlertTitle } from "@/components/okui/alert";

export default function AlertContentExample() {
  return (
    <div className="flex w-xl max-w-full flex-col gap-3">
      <Alert tone="info">
        <AlertTitle>Your profile is 80% complete</AlertTitle>
      </Alert>
      <Alert tone="info">
        <AlertDescription>Invoices are sent on the first of every month.</AlertDescription>
      </Alert>
      <Alert tone="warning">
        <AlertTitle>Before you publish</AlertTitle>
        <AlertDescription>
          <p>Fix these so readers see the page as you intend:</p>
          <ul>
            <li>Add a cover image.</li>
            <li>Write a short summary.</li>
            <li>Choose at least one category.</li>
          </ul>
        </AlertDescription>
      </Alert>
    </div>
  );
}
