import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Context } from "@/components/okui/context";

// It turns to a warning at 70% and an error at 90%. The words never depend on the color.
export default function ContextBarExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>A bar instead of a ring</CardTitle>
        <CardDescription>
          `variant="bar"` suits a toolbar with room. The percentage is written either way.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-end gap-1">
        <Context
          variant="bar"
          used={40_000}
          limit={200_000}
          usage={{ input: 31_000, output: 9_000 }}
        />
        <Context
          variant="bar"
          used={150_000}
          limit={200_000}
          usage={{ input: 120_000, output: 30_000 }}
        />
        <Context
          variant="bar"
          used={192_000}
          limit={200_000}
          usage={{ input: 150_000, output: 42_000 }}
        />
      </CardContent>
    </Card>
  );
}
