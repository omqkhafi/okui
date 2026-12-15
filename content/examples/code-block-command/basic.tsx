import { CodeBlockCommand } from "@/components/okui/code-block-command";

export default function CodeBlockCommandBasicExample() {
  return (
    <CodeBlockCommand
      aria-label="Install the Button"
      command="npx shadcn@latest add @okui/button"
      className="w-lg max-w-full"
    />
  );
}
