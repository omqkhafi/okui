import { CodeBlockCommand } from "@/components/okui/code-block-command";

export default function CodeBlockCommandPromptExample() {
  return (
    <CodeBlockCommand
      command="npx shadcn@latest add @okui/button"
      agentPrompt="ثبّت مكوّن Button من سجل OKUI في هذا المشروع، وتحقق من أنه يُبنى بلا أخطاء."
      variant="soft"
      className="w-lg max-w-full"
    />
  );
}
