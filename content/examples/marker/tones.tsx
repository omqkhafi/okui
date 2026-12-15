import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Marker } from "@/components/okui/marker";
import { AlertCircleIcon } from "@/lib/okui/icons/alert-circle";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";
import { InfoCircleIcon } from "@/lib/okui/icons/info-circle";

// `icon` takes an OKUI icon or your own element. `align` places the line at the start, middle or end.
export default function MarkerTonesExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Tone and icon</CardTitle>
        <CardDescription>
          `tone` colors the icon only. The words still say what it means, so color is never the
          sign.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Marker icon={CheckCircleIcon} tone="success" align="start">
          Synced 3 minutes ago
        </Marker>
        <Marker icon={InfoCircleIcon} tone="warning" variant="soft">
          Review the shared files before you continue
        </Marker>
        <Marker icon={AlertCircleIcon} tone="destructive" align="end">
          The last tool call failed
        </Marker>
      </CardContent>
    </Card>
  );
}
