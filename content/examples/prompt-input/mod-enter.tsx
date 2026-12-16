"use client";

import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/okui/prompt-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// With `submitOn="mod-enter"` Enter makes a line and Cmd or Ctrl+Enter sends: for long messages.
export default function PromptInputModEnterExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col gap-4 w-full max-w-lg">
      <p className="text-sm text-muted-foreground">
        Enter writes a new line. Cmd or Ctrl+Enter sends.
      </p>
      <div className="flex flex-col gap-3">
        <PromptInput
          submitOn="mod-enter"
          onSubmit={(text) => outcome({ lines: text.split("\n").length })} // @outcome
        >
          <PromptInputTextarea placeholder="Write at length" />
          <PromptInputFooter>
            <span />
            <PromptInputSubmit />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}
