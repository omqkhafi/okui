import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "@/components/okui/meter";

// The parts, for a layout of your own: the value above the track, a note under it.
export default function MeterComposeExample() {
  return (
    <Meter value={64} className="w-80 max-w-full" aria-label="Storage used">
      <div className="flex items-end justify-between">
        <span className="text-2xl font-semibold tabular-nums">
          <MeterValue className="text-foreground" />
        </span>
        <MeterLabel className="text-muted-foreground">Storage used</MeterLabel>
      </div>
      <MeterTrack className="h-3">
        <MeterIndicator />
      </MeterTrack>
      <p className="text-xs text-muted-foreground">6.4 GB of 10 GB</p>
    </Meter>
  );
}
