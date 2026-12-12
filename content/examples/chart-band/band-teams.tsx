// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, Legend, XAxis } from "@/components/okui/chart";
import { Band } from "@/components/okui/chart-band";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 24 }, (_, index) => {
  const teamA = Math.round(62 + index * 0.9 + 7 * Math.sin(index / 2.4));
  const teamB = Math.round(44 + index * 0.6 + 6 * Math.cos(index / 3));
  return {
    date: new Date(Date.UTC(2026, 0, 1 + index)),
    teamA,
    teamAMax: teamA + 9,
    teamAMin: teamA - 8,
    teamB,
    teamBMax: teamB + 7,
    teamBMin: teamB - 9,
  };
});

// One band and one line for each team in the same color. `strokeWidth={0}` leaves the lines as the only strokes.
export default function BandTeamsExample() {
  return (
    <LineChart data={days} zeroBased={false} aria-label="Scores of two teams">
      <Grid />
      <Band
        upperKey="teamAMax"
        lowerKey="teamAMin"
        label="Team A range"
        fill="var(--chart-1)"
        fillOpacity={0.18}
        strokeWidth={0}
      />
      <Band
        upperKey="teamBMax"
        lowerKey="teamBMin"
        label="Team B range"
        fill="var(--chart-3)"
        fillOpacity={0.18}
        strokeWidth={0}
      />
      <Line dataKey="teamA" label="Team A" color="var(--chart-1)" />
      <Line dataKey="teamB" label="Team B" color="var(--chart-3)" />
      <XAxis />
      <ChartTooltip />
      <Legend />
    </LineChart>
  );
}
