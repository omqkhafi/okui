import { Code } from "@/components/okui/code";

const CSS = `.card {
  padding: 1rem;
  border-radius: 12px; /* the surface radius */
}`;

export default function CodeVariantsExample() {
  return (
    <div className="flex w-lg max-w-full flex-col gap-4">
      <Code code={CSS} filename="card.css" language="css" variant="panel" />
      <Code code={CSS} filename="card.css" language="css" variant="soft" />
    </div>
  );
}
