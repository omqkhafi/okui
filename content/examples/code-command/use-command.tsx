import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { CodeCommand } from "@/components/okui/code-command";

export default function CodeCommandUseCommandExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Add the Button</CardTitle>
        <CardDescription>
          Written once as an npm command. Pick your manager: the choice is kept for every command on
          the site.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <CodeCommand
          variant="bare"
          aria-label="Install the Button"
          command="npx shadcn@latest add @okui/button"
        />
      </CardContent>
    </Card>
  );
}
