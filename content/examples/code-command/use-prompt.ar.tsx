import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { CodeCommand } from "@/components/okui/code-command";

export default function CodeCommandUsePromptExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>سلّمها إلى وكيل</CardTitle>
        <CardDescription>
          التبويب الأخير هو الخطوة نفسها مكتوبة تعليمة. تلتفّ أسطره وبلا علامة دولار.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <CodeCommand
          variant="bare"
          command="npx shadcn@latest add @okui/button"
          agentPrompt="ثبّت مكوّن Button من سجل OKUI في هذا المشروع، وتحقق من أنه يُبنى بلا أخطاء."
          storageKey={false}
        />
      </CardContent>
    </Card>
  );
}
