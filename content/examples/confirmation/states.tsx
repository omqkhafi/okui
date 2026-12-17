import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Confirmation } from "@/components/okui/confirmation";

// `destructive` makes Allow destructive. After the answer `state` is `approved` or `denied`.
export default function ConfirmationStatesExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>The states</CardTitle>
        <CardDescription>
          Asking, asking about something that cannot be undone, and the answers, kept as a line.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Confirmation
          variant="bare"
          name="read_file"
          description="Reads the file notes.md."
          always
        />
        <Confirmation
          variant="bare"
          name="delete_files"
          description="Removes every file in dist/. This cannot be undone."
          destructive
        />
        <Confirmation name="read_file" state="approved" />
        <Confirmation name="read_file" state="approved" scope="always" />
        <Confirmation name="delete_files" state="denied" />
      </CardContent>
    </Card>
  );
}
