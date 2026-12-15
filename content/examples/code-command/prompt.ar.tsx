import { CodeCommand } from "@/components/okui/code-command";

export default function CodeCommandPromptExample() {
  return (
    <CodeCommand
      command="npx shadcn@latest add @okui/button"
      agentPrompt="ثبّت مكوّن Button من سجل OKUI في هذا المشروع، وتحقق من أنه يُبنى بلا أخطاء."
      variant="soft"
      className="w-lg max-w-full"
    />
  );
}
