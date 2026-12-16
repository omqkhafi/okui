import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Question, type QuestionOption } from "@/components/okui/question";

const OPTIONS: QuestionOption[] = [
  { value: "next", label: "Next.js", description: "Server rendering and routes in one app" },
  { value: "vite", label: "Vite", description: "A fast build for a static site" },
  { value: "astro", label: "Astro", description: "Mostly content, little script" },
];
const CHECKS: QuestionOption[] = [
  { value: "types", label: "Type check" },
  { value: "lint", label: "Lint" },
  { value: "test", label: "Unit tests" },
  { value: "build", label: "Production build" },
];

// `answered` shows the labels of the values, then the words. `skipped` keeps only the question.
export default function QuestionStatesExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>How it ends</CardTitle>
        <CardDescription>
          An answered question and a skipped one keep the question as a line, with the answer under
          it.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Question
          variant="bare"
          title="Which framework should I use?"
          options={OPTIONS}
          state="answered"
          answer={{ values: ["vite"] }}
        />
        <Question
          variant="bare"
          title="Which checks should I run?"
          options={CHECKS}
          state="answered"
          answer={{ values: ["types", "test"], text: "and the docs build" }}
        />
        <Question
          variant="bare"
          title="Which framework should I use?"
          options={OPTIONS}
          state="skipped"
        />
      </CardContent>
    </Card>
  );
}
