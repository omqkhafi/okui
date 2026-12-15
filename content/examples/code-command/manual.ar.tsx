import { CodeCommand } from "@/components/okui/code-command";

export default function CodeCommandManualExample() {
  return (
    <div className="flex w-lg max-w-full flex-col gap-4">
      <CodeCommand aria-label="تثبيت TypeScript" command="npm install -D typescript @types/node" />
      <CodeCommand
        aria-label="تشغيل خادم التطوير"
        command="npm run dev -- --port 3000"
        managers={["bun", "pnpm"]}
        storageKey={false}
        variant="soft"
      />
    </div>
  );
}
