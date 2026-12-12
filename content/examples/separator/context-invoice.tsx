import { Separator } from "@/components/okui/separator";

const lines = [
  { name: "Design review", hours: "6 h", amount: "$720.00" },
  { name: "Prototype", hours: "14 h", amount: "$1,680.00" },
  { name: "Handoff and notes", hours: "3 h", amount: "$360.00" },
];

// A dashed line between the lines of an invoice, a plain one before the tax, and a strong one before
// the total. The amounts always run the same way.
export default function SeparatorContextInvoiceExample() {
  return (
    <article className="flex w-full max-w-md flex-col gap-3 rounded-(--ok-radius-surface) border border-border p-6 text-sm">
      <header className="flex items-baseline justify-between">
        <h3 className="text-base font-semibold">Invoice</h3>
        <bdi dir="ltr" className="text-muted-foreground">
          #2041
        </bdi>
      </header>
      <Separator strong />
      <ul className="flex flex-col gap-3">
        {lines.map((line, index) => (
          <li key={line.name} className="flex flex-col gap-3">
            {index > 0 ? <Separator variant="dashed" /> : null}
            <div className="flex items-center justify-between gap-4">
              <span className="flex flex-col">
                <span className="font-medium">{line.name}</span>
                <span className="text-muted-foreground">{line.hours}</span>
              </span>
              <bdi dir="ltr" className="tabular-nums">
                {line.amount}
              </bdi>
            </div>
          </li>
        ))}
      </ul>
      <Separator />
      <p className="flex justify-between text-muted-foreground">
        <span>Tax (15%)</span>
        <bdi dir="ltr" className="tabular-nums">
          $414.00
        </bdi>
      </p>
      <Separator strong />
      <p className="flex justify-between text-base font-semibold">
        <span>Total due</span>
        <bdi dir="ltr" className="tabular-nums">
          $3,174.00
        </bdi>
      </p>
    </article>
  );
}
