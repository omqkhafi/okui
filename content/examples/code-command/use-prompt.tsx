import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { CodeCommand } from "@/components/okui/code-command";

export default function CodeCommandUsePromptExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Hand it to an agent</CardTitle>
        <CardDescription>
          The last tab is the same step written as an instruction. It wraps and has no dollar sign.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <CodeCommand
          variant="bare"
          command="npx shadcn@latest add @okui/button"
          agentPrompt="Install the Button component from the OKUI registry into this project, and check that it builds without errors."
          storageKey={false}
        />
      </CardContent>
    </Card>
  );
}
