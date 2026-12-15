import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Tool, type ToolState } from "@/components/okui/tool";

const ROWS: {
  label: string;
  state: ToolState;
  input?: unknown;
  output?: unknown;
  error?: string;
}[] = [
  { label: "Input still being written", state: "pending" },
  { label: "Waiting for a person", state: "approval", input: { path: "notes.md" } },
  { label: "Running", state: "running", input: { query: "refund policy" } },
  { label: "Done", state: "done", input: { query: "refund policy" }, output: { results: 2 } },
  {
    label: "Failed",
    state: "error",
    input: { query: "refund policy" },
    error: "The search service did not answer in 5 s.",
  },
  { label: "Denied", state: "denied", input: { path: "notes.md" } },
];

// The states are `pending`, `approval`, `running`, `done`, `error` and `denied`. A failure opens on its own.
export default function ToolStatesExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>The states</CardTitle>
        <CardDescription>
          The title says each in words. The icon and the shimmer only echo it.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {ROWS.map((row) => (
          <div key={row.state} className="flex flex-col gap-0.5">
            <p className="text-xs text-muted-foreground">{row.label}</p>
            <Tool
              name={
                row.state === "approval" || row.state === "denied" ? "write_file" : "search_help"
              }
              state={row.state}
              input={row.input}
              output={row.output}
              error={row.error}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
