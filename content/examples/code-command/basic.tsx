import { CodeCommand } from "@/components/okui/code-command";

export default function CodeCommandBasicExample() {
  return (
    <CodeCommand
      aria-label="Install the Button"
      command="npx shadcn@latest add @okui/button"
      className="w-lg max-w-full"
    />
  );
}
