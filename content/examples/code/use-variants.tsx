import { Card, CardContent } from "@/components/okui/card";
import { Code } from "@/components/okui/code";

const CSS = `.card {
  padding: 1rem;
  border-radius: 12px; /* the surface radius */
}`;

export default function CodeUseVariantsExample() {
  return (
    <div className="grid w-full max-w-2xl gap-6 sm:grid-cols-2">
      <figure className="flex flex-col gap-2">
        <Code code={CSS} filename="card.css" language="css" variant="soft" />
        <figcaption className="text-center text-sm text-muted-foreground">
          <code>variant="soft"</code>
        </figcaption>
      </figure>
      <figure className="flex flex-col gap-2">
        <Card>
          <CardContent>
            <Code code={CSS} filename="card.css" language="css" variant="bare" />
          </CardContent>
        </Card>
        <figcaption className="text-center text-sm text-muted-foreground">
          <code>variant="bare"</code>
        </figcaption>
      </figure>
    </div>
  );
}
