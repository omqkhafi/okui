import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Tool } from "@/components/okui/tool";

// `title` replaces the whole title. `name` stays the tool's own name, and `description` adds a detail after it.
export default function ToolTitleExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Your own title</CardTitle>
        <CardDescription>
          When the written title is not the sentence you want, give your own.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        <Tool
          name="search_help"
          state="done"
          title="Searched 2 help pages"
          description="0.4 s"
          input={{ query: "refund policy" }}
          output="help/refunds.md, help/returns.md"
        />
        <Tool name="write_file" state="done" title="Wrote notes.md" description="1.2 s" />
      </CardContent>
    </Card>
  );
}
