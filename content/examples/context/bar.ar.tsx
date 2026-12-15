import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Context } from "@/components/okui/context";

// يتحول إلى تحذير عند 70% وإلى خطأ عند 90%. والكلمات لا تعتمد على اللون أبدًا.
export default function ContextBarExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>شريط بدل حلقة</CardTitle>
        <CardDescription>
          يناسب `variant="bar"` شريط أدوات فيه متسع. والنسبة مكتوبة في الحالتين.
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
