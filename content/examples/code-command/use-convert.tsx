import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { CodeCommand } from "@/components/okui/code-command";

export default function CodeCommandUseConvertExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>From one command</CardTitle>
        <CardDescription>
          The first is converted for every manager. The second gives pnpm its own command and shows
          two tabs only.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <CodeCommand
          variant="bare"
          aria-label="Install TypeScript"
          command="npm install -D typescript @types/node"
          storageKey={false}
        />
        <CodeCommand
          variant="bare"
          aria-label="Start the dev server"
          command="npm run dev -- --port 3000"
          pnpm="pnpm dev --port 3000"
          managers={["bun", "pnpm"]}
          storageKey={false}
        />
      </CardContent>
    </Card>
  );
}
