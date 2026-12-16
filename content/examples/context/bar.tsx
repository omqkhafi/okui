import { Context } from "@/components/okui/context";

// It turns to a warning at 70% and an error at 90%. The words never depend on the color.
export default function ContextBarExample() {
  return (
    <div className="flex flex-col gap-4 w-full max-w-md">
      <p className="text-sm text-muted-foreground">
        `variant="bar"` suits a toolbar with room. The percentage is written either way.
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
