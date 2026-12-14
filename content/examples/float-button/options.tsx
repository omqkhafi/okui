import { FloatButton } from "@/components/okui/float-button";
import { Icon } from "@/components/okui/icon";
import { AddIcon } from "@/lib/okui/icons/add";
import { EditIcon } from "@/lib/okui/icons/edit";
import { ShareIcon } from "@/lib/okui/icons/share";

export default function ButtonFloatOptionsExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface-lg) bg-card shadow-md">
      <FloatButton anchor="container" position="top-start" aria-label="Follows the radius">
        <Icon icon={AddIcon} />
      </FloatButton>
      <FloatButton anchor="container" position="top-center" round aria-label="Round">
        <Icon icon={EditIcon} />
      </FloatButton>
      <FloatButton
        anchor="container"
        position="top-end"
        variant="secondary"
        elevation="none"
        aria-label="Secondary, no shadow"
      >
        <Icon icon={ShareIcon} />
      </FloatButton>
      <FloatButton
        anchor="container"
        position="bottom-end"
        variant="secondary"
        size="icon-lg"
        elevation="sm"
        offset={32}
        aria-label="Offset of 32px"
      >
        <Icon icon={AddIcon} />
      </FloatButton>
    </div>
  );
}
