import { CodeBlock } from "@/components/okui/code-block";

const CSS = `.card {
  padding: 1rem;
  border-radius: 12px; /* the surface radius */
}`;

export default function CodeBlockVariantsExample() {
  return (
    <div className="flex w-lg max-w-full flex-col gap-4">
      <CodeBlock code={CSS} filename="card.css" language="css" />
      <CodeBlock code={CSS} filename="card.css" language="css" variant="soft" />
    </div>
  );
}
