import { CodeCommand } from "@/components/okui/code-command";

export default function CodeCommandPromptExample() {
  return (
    <CodeCommand
      command="npx shadcn@latest add @okui/button"
      agentPrompt="Install the Button component from the OKUI registry into this project, and check that it builds without errors."
      variant="soft"
      className="w-lg max-w-full"
    />
  );
}
