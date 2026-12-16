"use client";

import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/okui/prompt-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const COMMANDS = [
  { value: "review", label: "review" },
  { value: "test", label: "test" },
  { value: "explain", label: "explain" },
  { value: "clear", label: "clear" },
];

const FILES = [
  { value: "src/auth/session.ts", label: "src/auth/session.ts" },
  { value: "src/auth/token.ts", label: "src/auth/token.ts" },
  { value: "package.json", label: "package.json" },
  { value: "README.md", label: "README.md" },
];

// `triggers` opens a list at the caret: `/` at the start for commands, `@` anywhere for files.
export default function PromptInputTriggersExample() {
  const outcome = useOutcome(); // @outcome

  return (
    <div className="flex flex-col gap-4 w-full max-w-lg">
      <p className="text-sm text-muted-foreground">
        اكتب / لأوامر جاهزة، أو @ لإشارة إلى ملف. تفتح القائمة عند المؤشر، وEnter يختار منها ولا يرسل
        ما دامت مفتوحة.
      </p>
      <div className="flex flex-col gap-3">
        <PromptInput
          onSubmit={outcome} // @outcome
        >
          <PromptInputTextarea
            placeholder="اكتب رسالة، أو / للأوامر، أو @ لملف"
            triggers={[
              { char: "/", boundary: "start", type: "command", items: COMMANDS },
              { char: "@", items: FILES },
            ]}
          />
          <PromptInputFooter>
            <span className="text-xs text-muted-foreground">/ · @</span>
            <PromptInputSubmit />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}
