import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Tool, type ToolState } from "@/components/okui/tool";

const ROWS: {
  label: string;
  state: ToolState;
  input?: unknown;
  output?: unknown;
  error?: string;
}[] = [
  { label: "المدخل ما زال يُكتب", state: "pending" },
  { label: "ينتظر شخصًا", state: "approval", input: { path: "notes.md" } },
  { label: "يعمل", state: "running", input: { query: "سياسة الاسترجاع" } },
  { label: "انتهى", state: "done", input: { query: "سياسة الاسترجاع" }, output: { results: 2 } },
  {
    label: "فشل",
    state: "error",
    input: { query: "سياسة الاسترجاع" },
    error: "لم تجب خدمة البحث خلال 5 ثوانٍ.",
  },
  { label: "رُفض", state: "denied", input: { path: "notes.md" } },
];

// الحالات `pending` و`approval` و`running` و`done` و`error` و`denied`. والفشل يُفتح من تلقاء نفسه.
export default function ToolStatesExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>الحالات</CardTitle>
        <CardDescription>
          يقول العنوان كلًّا منها بكلمات. والأيقونة واللمعان يردّدانها فقط.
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
