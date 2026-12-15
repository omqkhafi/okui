import { CodeBlockCommand } from "@/components/okui/code-block-command";

export default function CodeBlockCommandPromptExample() {
  return (
    <CodeBlockCommand
      command="npx shadcn@latest add @okui/button"
      agentPrompt="Install the Button component from the OKUI registry into this project, and check that it builds without errors."
      variant="soft"
      className="w-lg max-w-full"
    />
  );
}
