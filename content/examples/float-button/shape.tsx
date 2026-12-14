import { FloatButton } from "@/components/okui/float-button";
import { Icon } from "@/components/okui/icon";
import { AddIcon } from "@/lib/okui/icons/add";
import { EditIcon } from "@/lib/okui/icons/edit";
import { ShareIcon } from "@/lib/okui/icons/share";

// The same button on four small pages. The code under each is all it takes.
function Page({ code, children }: { code: string; children: React.ReactNode }) {
  return (
    <figure className="flex flex-col items-center gap-2">
      <div className="relative h-40 w-full overflow-hidden rounded-(--ok-radius-surface-lg) bg-card shadow-md">
        <div aria-hidden className="flex flex-col gap-2 p-4">
          {["w-2/3", "w-full", "w-5/6", "w-1/2"].map((width) => (
            <span key={width} className={`h-2 rounded-(--ok-radius-full) bg-muted ${width}`} />
          ))}
        </div>
        {children}
      </div>
      <figcaption>
        <code dir="ltr" className="text-xs text-muted-foreground">
          {code}
        </code>
      </figcaption>
    </figure>
  );
}

export default function ButtonFloatShapeExample() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4">
      <Page code="default">
        <FloatButton anchor="container" aria-label="Follows the radius">
          <Icon icon={AddIcon} />
        </FloatButton>
      </Page>
      <Page code="round">
        <FloatButton anchor="container" round aria-label="Round">
          <Icon icon={EditIcon} />
        </FloatButton>
      </Page>
      <Page code='variant="secondary"'>
        <FloatButton anchor="container" variant="secondary" aria-label="Secondary">
          <Icon icon={ShareIcon} />
        </FloatButton>
      </Page>
      <Page code='size="xl" round'>
        <FloatButton anchor="container" size="xl" round>
          <Icon icon={AddIcon} data-icon="inline-start" />
          New
        </FloatButton>
      </Page>
    </div>
  );
}
