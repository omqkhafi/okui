import { Meter } from "@/components/okui/meter";

// tone is the color of the fill. Color is never the only sign: the label and the value say the same
// thing in words.
export default function MeterToneExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-5">
      <Meter tone="default" value={50} label="Storage" showValue />
      <Meter tone="success" value={92} label="Battery" showValue />
      <Meter tone="warning" value={78} label="Memory" showValue />
      <Meter tone="destructive" value={97} label="Disk" showValue />
    </div>
  );
}
