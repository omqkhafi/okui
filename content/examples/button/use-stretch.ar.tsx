import { Button } from "@/components/okui/button";

export default function ButtonUseStretchExample() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-8">
      {[false, true].map((stretch) => (
        <figure key={String(stretch)} className="flex flex-col items-center gap-2">
          <Button size="xl" stretch={stretch}>
            انضم
          </Button>
          <figcaption>
            <code dir="ltr" className="text-xs text-muted-foreground">
              {stretch ? 'size="xl" stretch' : 'size="xl"'}
            </code>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
