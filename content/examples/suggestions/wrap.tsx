import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Suggestion, Suggestions } from "@/components/okui/suggestions";

const PROMPTS = [
  "Summarize this file",
  "Find the bug in my last commit",
  "Explain how the cache works",
  "Write tests for the parser",
  "Suggest a better name for this function",
  "Review the pull request",
];

// A row suits the space above a prompt box; wrapping suits a screen with room.
export default function SuggestionsWrapExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>An empty chat</CardTitle>
        <CardDescription>
          `layout="wrap"` breaks onto lines where there is room, such as the screen before the first
          message.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 py-4">
        <p className="text-lg font-medium">What can I help with?</p>
        <Suggestions layout="wrap" className="justify-center">
          {PROMPTS.map((prompt) => (
            <Suggestion key={prompt} suggestion={prompt} />
          ))}
        </Suggestions>
      </CardContent>
    </Card>
  );
}
