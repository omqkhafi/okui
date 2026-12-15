import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { StackTrace } from "@/components/okui/stack-trace";

const STACK =
  "TypeError: Cannot read properties of undefined (reading 'id')\n    at getUser (/app/src/lib/users.ts:42:17)\n    at loadAccount (/app/src/app/account/page.tsx:18:22)\n    at renderWithHooks (/app/node_modules/react-dom/cjs/react-dom-server.node.development.js:4389:16)\n    at renderElement (/app/node_modules/react-dom/cjs/react-dom-server.node.development.js:5012:9)\n    at async Promise.all (index 0)\n    at handler (/app/src/app/api/account/route.ts:9:3)\n    at node:internal/process/task_queues:105:5";

// Or pass `internal` to decide which frames are not yours.
export default function StackTraceAllExample() {
  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>Every frame</CardTitle>
        <CardDescription>`foldInternal` set to false lists every frame, in order.</CardDescription>
      </CardHeader>
      <CardContent>
        <StackTrace error={STACK} defaultOpen foldInternal={false} />
      </CardContent>
    </Card>
  );
}
