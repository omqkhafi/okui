import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  Trace,
  TraceDescription,
  TraceIcon,
  TraceItem,
  TraceLine,
  TraceTitle,
} from "@/components/okui/trace";
import { FileEditIcon } from "@/lib/okui/icons/file-edit";
import { SearchIcon } from "@/lib/okui/icons/search";
import { TerminalIcon } from "@/lib/okui/icons/terminal";

// Every step has the same shape: an icon, a title in a sentence, and a detail that is never cut.
// The title says what happened, so a screen reader needs nothing else.
export default function TraceOverviewExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Fix the failing build</CardTitle>
        <CardDescription>What the agent did, in the order it did it.</CardDescription>
      </CardHeader>
      <CardContent>
        <Trace>
          <TraceItem>
            <TraceLine>
              <TraceIcon icon={SearchIcon} />
              <TraceTitle>Searched for “type error” in the project</TraceTitle>
            </TraceLine>
          </TraceItem>
          <TraceItem>
            <TraceLine>
              <TraceIcon icon={FileEditIcon} />
              <TraceTitle>Edited save.ts</TraceTitle>
              <TraceDescription>+4 −1</TraceDescription>
            </TraceLine>
          </TraceItem>
          <TraceItem>
            <TraceLine status="running">
              <TraceIcon icon={TerminalIcon} />
              <TraceTitle>Running bun run build</TraceTitle>
            </TraceLine>
          </TraceItem>
          <TraceItem>
            <TraceLine status="pending">
              <TraceIcon />
              <TraceTitle>Run bun test</TraceTitle>
            </TraceLine>
          </TraceItem>
        </Trace>
      </CardContent>
    </Card>
  );
}
