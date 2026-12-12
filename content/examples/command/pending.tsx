"use client";

import { Command, CommandInput, CommandItem, CommandList } from "@/components/okui/command";
import { Loader } from "@/components/okui/loader";
import { useOutcome } from "@/docs/outcome"; // @outcome

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

// A promise from `onSelect` (or the Command's `onAction`) keeps the command pending until it
// settles: it is `aria-busy` and `aria-disabled`, pressing it again does nothing, and a screen
// reader is told once it has taken a second. A rejection is the command's `error`, which a render
// function reads, until it runs again.
export default function CommandPendingExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Command className="max-w-md">
      <CommandInput placeholder="Search actions…" />
      <CommandList>
        <CommandItem
          value="deploy"
          onSelect={async () => {
            await wait(1200);
            outcome("Deployed to production"); // @outcome
          }}
        >
          {(state) => (
            <>
              <span className="flex-1">Deploy to production</span>
              {state.pending ? <Loader size="sm" aria-hidden="true" /> : null}
            </>
          )}
        </CommandItem>
        <CommandItem
          value="sync"
          onSelect={async () => {
            await wait(600);
            outcome("Couldn't sync: offline"); // @outcome
            throw new Error("Offline");
          }}
        >
          {(state) => (
            <>
              <span className="flex-1">Sync with server</span>
              {state.pending ? <Loader size="sm" aria-hidden="true" /> : null}
              {!state.pending && state.error !== undefined ? (
                <span className="text-xs text-destructive">Failed, try again</span>
              ) : null}
            </>
          )}
        </CommandItem>
      </CommandList>
    </Command>
  );
}
