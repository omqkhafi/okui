import { Context } from "@/components/okui/context";

// يتحول إلى تحذير عند 70% وإلى خطأ عند 90%. والكلمات لا تعتمد على اللون أبدًا.
export default function ContextBarExample() {
  return (
    <div className="flex flex-col gap-4 w-full max-w-md">
      <p className="text-sm text-muted-foreground">
        يناسب `variant="bar"` شريط أدوات فيه متسع. والنسبة مكتوبة في الحالتين.
      </p>
      <div className="flex flex-col items-end gap-1">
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
      </div>
    </div>
  );
}
