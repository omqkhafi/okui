import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  Trace,
  TraceDescription,
  TraceIcon,
  TraceItem,
  TraceLine,
  TraceTitle,
} from "@/components/okui/trace";

// The status is in the title as well as in the icon and the color: a person who cannot tell the
// colors apart, or hears the page, reads the same thing. Write the title in the tense of the status.
export default function TraceStatusExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Four statuses</CardTitle>
        <CardDescription>
          Done has no status. Running shimmers, and the shimmer stops under reduced motion.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Trace>
          <TraceItem>
            <TraceLine>
              <TraceIcon />
              <TraceTitle>Ran bun install</TraceTitle>
              <TraceDescription>1.8s</TraceDescription>
            </TraceLine>
          </TraceItem>
          <TraceItem>
            <TraceLine status="running">
              <TraceIcon />
              <TraceTitle>Running bun run build</TraceTitle>
            </TraceLine>
          </TraceItem>
          <TraceItem>
            <TraceLine status="error">
              <TraceIcon />
              <TraceTitle>Failed to run bun run lint</TraceTitle>
              <TraceDescription>exit 1</TraceDescription>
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
