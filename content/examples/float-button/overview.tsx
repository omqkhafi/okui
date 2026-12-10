import { Add01Icon, Image01Icon, Mic01Icon, Note01Icon } from "@hugeicons/core-free-icons";

import {
  FloatButtonMenu,
  FloatButtonMenuContent,
  FloatButtonMenuItem,
  FloatButtonMenuTrigger,
} from "@/components/okui/float-button";
import { Icon } from "@/components/okui/icon";

export default function ButtonFloatOverviewExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div className="flex flex-col gap-3 p-4">
        <div className="h-3 w-1/3 rounded-full bg-muted" />
        <div className="h-2 w-full rounded-full bg-muted" />
        <div className="h-2 w-5/6 rounded-full bg-muted" />
        <div className="h-2 w-2/3 rounded-full bg-muted" />
      </div>
      <FloatButtonMenu anchor="container" aria-label="Create">
        <FloatButtonMenuTrigger aria-label="Create">
          <Icon icon={Add01Icon} />
        </FloatButtonMenuTrigger>
        <FloatButtonMenuContent>
          <FloatButtonMenuItem size="lg">
            <Icon icon={Note01Icon} data-icon="inline-start" />
            Note
          </FloatButtonMenuItem>
          <FloatButtonMenuItem size="lg">
            <Icon icon={Image01Icon} data-icon="inline-start" />
            Photo
          </FloatButtonMenuItem>
          <FloatButtonMenuItem size="lg">
            <Icon icon={Mic01Icon} data-icon="inline-start" />
            Voice memo
          </FloatButtonMenuItem>
        </FloatButtonMenuContent>
      </FloatButtonMenu>
    </div>
  );
}
