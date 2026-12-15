import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceItem,
  TraceLine,
  TraceLink,
  TraceTitle,
} from "@/components/okui/trace";
import { GlobeIcon } from "@/lib/okui/icons/globe";

// A list of sources: a summary that says how many, and a link for each one. An `external` link
// opens in a new tab, shows an arrow, and tells a screen reader so.
export default function TraceLinksExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Sources</CardTitle>
        <CardDescription>Each source is a plain link inside the list.</CardDescription>
      </CardHeader>
      <CardContent>
        <Trace>
          <TraceItem>
            <TraceCollapsible defaultOpen>
              <TraceCollapsibleTrigger>
                <TraceLine>
                  <TraceIcon icon={GlobeIcon} />
                  <TraceTitle>Used 3 sources</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <Trace>
                  <TraceItem>
                    <TraceLink href="https://example.com/docs/streaming" external>
                      <TraceLine>
                        <TraceTitle>Streaming responses</TraceTitle>
                      </TraceLine>
                    </TraceLink>
                  </TraceItem>
                  <TraceItem>
                    <TraceLink href="https://example.com/docs/markdown" external>
                      <TraceLine>
                        <TraceTitle>Markdown while it streams</TraceTitle>
                      </TraceLine>
                    </TraceLink>
                  </TraceItem>
                  <TraceItem>
                    <TraceLink href="#usage">
                      <TraceLine>
                        <TraceTitle>Back to the usage section</TraceTitle>
                      </TraceLine>
                    </TraceLink>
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
