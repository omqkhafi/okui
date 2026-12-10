import { InlineEdit } from "@/components/okui/inline-edit";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";

export default function InlineEditCardExample() {
  return (
    <Card className="w-96 max-w-full">
      <CardHeader>
        <CardTitle>
          <InlineEdit
            as="h3"
            variant="bare"
            fullWidth
            label="Name"
            className="font-semibold"
            defaultValue="Atlas survey team"
          />
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <InlineEdit
          multiline
          fullWidth
          variant="soft"
          label="About"
          placeholder="Add a few words"
          defaultValue="Maps the coast every spring."
        />
        <InlineEdit
          fullWidth
          type="email"
          variant="soft"
          label="Email"
          defaultValue="atlas@example.com"
          validate={(next) => (next.includes("@") ? null : "Enter a valid email address")}
        />
      </CardContent>
    </Card>
  );
}
