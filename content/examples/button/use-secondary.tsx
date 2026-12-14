import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { DownloadIcon } from "@/lib/okui/icons/download";
import { ShareIcon } from "@/lib/okui/icons/share";

export default function ButtonUseSecondaryExample() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button variant="secondary">
        <Icon icon={DownloadIcon} data-icon="inline-start" />
        Export
      </Button>
      <Button variant="secondary">
        <Icon icon={ShareIcon} data-icon="inline-start" />
        Share
      </Button>
    </div>
  );
}
