import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Context } from "@/components/okui/context";

// `used` و`limit` رموز كما يبلّغ بها النموذج. ويسرد `usage` الأجزاء التي تعطيها فقط.
export default function ContextOverviewExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>نافذة سياق</CardTitle>
        <CardDescription>
          ضع المؤشر على الحلقة، أو اضغطها، لترى الأرقام: النسبة وما بقي وأين ذهبت الرموز.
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
