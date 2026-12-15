import { CodeBlockCommand } from "@/components/okui/code-block-command";

export default function CodeBlockCommandManualExample() {
  return (
    <div className="flex w-lg max-w-full flex-col gap-4">
      <CodeBlockCommand
        aria-label="تثبيت TypeScript"
        command="npm install -D typescript @types/node"
      />
      <CodeBlockCommand
        aria-label="تشغيل خادم التطوير"
        command="npm run dev -- --port 3000"
        managers={["bun", "pnpm"]}
        storageKey={false}
        variant="soft"
      />
    </div>
  );
}
