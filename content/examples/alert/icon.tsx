import { Notification03Icon } from "@hugeicons/core-free-icons";

import { Alert, AlertDescription, AlertTitle } from "@/components/okui/alert";
import { Icon } from "@/components/okui/icon";

export default function AlertIconExample() {
  return (
    <div className="flex w-xl max-w-full flex-col gap-3">
      <Alert tone="info" icon={<Icon icon={Notification03Icon} />}>
        <AlertTitle>An icon of your own</AlertTitle>
        <AlertDescription>The tone still colors the edge and the wash.</AlertDescription>
      </Alert>
      <Alert tone="info" icon={false}>
        <AlertTitle>No icon</AlertTitle>
        <AlertDescription>The tone still colors the edge and the wash.</AlertDescription>
      </Alert>
      <Alert tone="info" iconAlign="center">
        <AlertTitle>Icon in the middle</AlertTitle>
        <AlertDescription>
          With iconAlign="center" the icon sits in the middle of the whole alert, which helps when
          the text runs over several lines.
        </AlertDescription>
      </Alert>
    </div>
  );
}
