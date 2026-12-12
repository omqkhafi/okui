import { Icon } from "@/components/okui/icon";
import { FolderIcon } from "@/lib/okui/icons/folder";

// Each icon is drawn once per family. Without `family` the nearest `data-ok-shape` picks one, so an
// icon inside a sharp area is sharp. `standard` is chosen only by name.
const families = ["rounded", "standard", "sharp"] as const;
const label = "text-xs text-muted-foreground";

export default function IconFamilyExample() {
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex flex-wrap items-start justify-center gap-10">
        {families.map((family) => (
          <figure key={family} className="flex flex-col items-center gap-3">
            <Icon icon={FolderIcon} family={family} size={48} />
            <figcaption className={label}>{family}</figcaption>
          </figure>
        ))}
      </div>
      <div className="flex flex-wrap items-start justify-center gap-10">
        <figure data-ok-shape="rounded" className="flex flex-col items-center gap-3">
          <Icon icon={FolderIcon} size={48} />
          <figcaption className={label}>data-ok-shape=&quot;rounded&quot;</figcaption>
        </figure>
        <figure data-ok-shape="sharp" className="flex flex-col items-center gap-3">
          <Icon icon={FolderIcon} size={48} />
          <figcaption className={label}>data-ok-shape=&quot;sharp&quot;</figcaption>
        </figure>
      </div>
    </div>
  );
}
