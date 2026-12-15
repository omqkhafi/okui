import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { StackTrace } from "@/components/okui/stack-trace";

const STACK =
  "TypeError: Cannot read properties of undefined (reading 'id')\n    at getUser (/app/src/lib/users.ts:42:17)\n    at loadAccount (/app/src/app/account/page.tsx:18:22)\n    at renderWithHooks (/app/node_modules/react-dom/cjs/react-dom-server.node.development.js:4389:16)\n    at renderElement (/app/node_modules/react-dom/cjs/react-dom-server.node.development.js:5012:9)\n    at async Promise.all (index 0)\n    at handler (/app/src/app/api/account/route.ts:9:3)\n    at node:internal/process/task_queues:105:5";

// `onFrameClick` does the same with a button, for a callback. Frames of libraries stay plain text.
export default function StackTraceLinksExample() {
  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>Frames that lead somewhere</CardTitle>
        <CardDescription>
          Give `frameHref` and a frame of yours becomes a link, such as to open the file in an
          editor.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <StackTrace
          error={STACK}
          defaultOpen
          frameHref={(frame) => `vscode://file${frame.file}:${frame.line}:${frame.column ?? 1}`}
        />
      </CardContent>
    </Card>
  );
}
