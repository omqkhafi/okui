import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "@/components/okui/meter";

// The parts, for a layout of your own: the value above the track, a note under it.
export default function MeterComposeExample() {
  return (
    <Meter value={64} className="w-80 max-w-full" aria-label="المساحة المستخدمة">
      <div className="flex items-end justify-between">
        <span className="text-2xl font-semibold tabular-nums">
          <MeterValue className="text-foreground" />
        </span>
        <MeterLabel className="text-muted-foreground">المساحة المستخدمة</MeterLabel>
      </div>
      <MeterTrack className="h-3">
        <MeterIndicator />
      </MeterTrack>
      <p className="text-xs text-muted-foreground">6.4 جيجابايت من 10</p>
    </Meter>
  );
}
