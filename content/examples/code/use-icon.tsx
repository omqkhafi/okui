import { Code } from "@/components/okui/code";
import { SparklesIcon } from "@/lib/okui/icons/sparkles";

export default function CodeUseIconExample() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <figure className="flex flex-col gap-2">
        <Code code="export const ok = true;" filename="flags.ts" size="sm" variant="soft" />
        <figcaption className="text-center text-sm text-muted-foreground">
          From the extension: .ts
        </figcaption>
      </figure>
      <figure className="flex flex-col gap-2">
        <Code
          code="FROM node:22-alpine"
          filename="Dockerfile"
          language="dockerfile"
          size="sm"
          variant="soft"
        />
        <figcaption className="text-center text-sm text-muted-foreground">
          From the name: Dockerfile
        </figcaption>
      </figure>
      <figure className="flex flex-col gap-2">
        <Code
          code="hello"
          filename="notes.xyz"
          language="text"
          size="sm"
          variant="soft"
          icon={SparklesIcon}
        />
        <figcaption className="text-center text-sm text-muted-foreground">
          Your own: {"icon={SparklesIcon}"}
        </figcaption>
      </figure>
      <figure className="flex flex-col gap-2">
        <Code
          code="hello"
          filename="plain.txt"
          language="text"
          size="sm"
          variant="soft"
          icon={false}
        />
        <figcaption className="text-center text-sm text-muted-foreground">
          None: {"icon={false}"}
        </figcaption>
      </figure>
    </div>
  );
}
