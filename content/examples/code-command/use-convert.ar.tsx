import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { CodeCommand } from "@/components/okui/code-command";

export default function CodeCommandUseConvertExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>من أمر واحد</CardTitle>
        <CardDescription>
          الأول يُحوَّل لكل مدير. والثاني يعطي pnpm أمره الخاص ويعرض تبويبين فقط.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <CodeCommand
          variant="bare"
          aria-label="تثبيت TypeScript"
          command="npm install -D typescript @types/node"
          storageKey={false}
        />
        <CodeCommand
          variant="bare"
          aria-label="تشغيل خادم التطوير"
          command="npm run dev -- --port 3000"
          pnpm="pnpm dev --port 3000"
          managers={["bun", "pnpm"]}
          storageKey={false}
        />
      </CardContent>
    </Card>
  );
}
