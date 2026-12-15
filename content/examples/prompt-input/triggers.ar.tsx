"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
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
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>أوامر وملفات</CardTitle>
        <CardDescription>
          اكتب / لأوامر جاهزة، أو @ لإشارة إلى ملف. تفتح القائمة عند المؤشر، وEnter يختار منها ولا يرسل
          ما دامت مفتوحة.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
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
      </CardContent>
    </Card>
  );
}
