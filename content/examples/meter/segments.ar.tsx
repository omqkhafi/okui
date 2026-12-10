import { Meter } from "@/components/okui/meter";

// segments cuts the track into that many parts. The fill reaches into the one the value is in.
export default function MeterSegmentsExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-5">
      <Meter segments={10} value={70} label="الإشارة" showValue />
      <Meter segments={5} size="lg" tone="success" value={80} label="البطارية" showValue />
    </div>
  );
}
