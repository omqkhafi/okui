import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Context } from "@/components/okui/context";

// `used` and `limit` are tokens, as the model reports them. `usage` lists only the parts you give.
export default function ContextOverviewExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Claude-style window</CardTitle>
        <CardDescription>
          Rest the pointer on the ring, or press it, for the numbers: the share, what is left, and
          where the tokens went.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex justify-end">
        <Context
          used={84_300}
          limit={200_000}
          openOnHover
          usage={{
            input: 61_200,
            output: 9_800,
            reasoning: 5_300,
            cachedInput: 6_000,
            cacheWrite: 2_000,
          }}
          cost="$0.42"
        />
      </CardContent>
    </Card>
  );
}
