import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceItem,
  TraceLine,
  TraceTitle,
} from "@/components/okui/trace";
import { SearchIcon } from "@/lib/okui/icons/search";

// A summary that opens to its steps: the row is a button with `aria-expanded`, and the steps are a
// Trace of their own. `keepMounted` keeps the steps in the page while it is closed, so a step that
// was open is still open when the summary opens again.
export default function TraceDetailsExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>A summary and its steps</CardTitle>
        <CardDescription>Open the summary to see each step.</CardDescription>
      </CardHeader>
      <CardContent>
        <Trace>
          <TraceItem>
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine>
                  <TraceIcon icon={SearchIcon} />
                  <TraceTitle>Researched in 3 steps</TraceTitle>
                  <TraceDescription>12s</TraceDescription>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent keepMounted>
                <Trace>
                  <TraceItem>
                    <TraceCollapsible>
                      <TraceCollapsibleTrigger>
                        <TraceLine>
                          <TraceIcon />
                          <TraceTitle>Searched for “streaming markdown”</TraceTitle>
                        </TraceLine>
                      </TraceCollapsibleTrigger>
                      <TraceCollapsibleContent>
                        8 results. The first two cover unfinished syntax while it streams.
                      </TraceCollapsibleContent>
                    </TraceCollapsible>
                  </TraceItem>
                  <TraceItem>
                    <TraceLine>
                      <TraceIcon />
                      <TraceTitle>Read the first result</TraceTitle>
                    </TraceLine>
                  </TraceItem>
                  <TraceItem>
                    <TraceLine>
                      <TraceIcon />
                      <TraceTitle>Wrote a summary</TraceTitle>
                    </TraceLine>
                  </TraceItem>
                </Trace>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </TraceItem>
        </Trace>
      </CardContent>
    </Card>
  );
}
