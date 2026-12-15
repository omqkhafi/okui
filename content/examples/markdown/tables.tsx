import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Markdown } from "@/components/okui/markdown";

const REPLY = `| Step | Time | Status |
| :--- | ---: | :---: |
| Install | 1.8s | done |
| Build | 12.4s | running |
| Test | - | waiting |

- [x] Install the packages
- [ ] Fix the lint errors
- [ ] Ship it`;

// A table scrolls sideways inside its own region, which a keyboard can focus. The alignment of a
// column follows the reading direction: `start` and `end`, never left and right.
export default function MarkdownTablesExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Tables and tasks</CardTitle>
        <CardDescription>
          A task shows whether it is done, and cannot be changed here.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Markdown size="sm">{REPLY}</Markdown>
      </CardContent>
    </Card>
  );
}
