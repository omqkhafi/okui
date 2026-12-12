import { DitherPattern } from "@/components/okui/chart-dither";
import {
  RadialAxis,
  RadialBar,
  RadialChart,
  useRadialChart,
  type RadialSeries,
} from "@/components/okui/radial-chart";

type State = { state: string; name: string } & Record<string, number | string>;

const series: RadialSeries[] = [
  { dataKey: "under14", label: "أقل من 14", color: "url(#radial-dither-0)" },
  { dataKey: "age14to24", label: "14–24", color: "url(#radial-dither-1)" },
  { dataKey: "age25to44", label: "25–44", color: "url(#radial-dither-2)" },
  { dataKey: "age45to64", label: "45–64", color: "url(#radial-dither-3)" },
  { dataKey: "age65plus", label: "65+", color: "url(#radial-dither-4)" },
];

const colors = [1, 2, 3, 4, 5].map((n) => `var(--ok-series-${n}, var(--chart-${n}))`);

// The 50 states and DC, the largest first. Rounded counts in millions, split by shares of the nation's ages.
const totals: [code: string, name: string, millions: number][] = [
  ["CA", "California", 39.0],
  ["TX", "Texas", 30.5],
  ["FL", "Florida", 22.6],
  ["NY", "New York", 19.6],
  ["PA", "Pennsylvania", 13.0],
  ["IL", "Illinois", 12.5],
  ["OH", "Ohio", 11.8],
  ["GA", "Georgia", 11.0],
  ["NC", "North Carolina", 10.8],
  ["MI", "Michigan", 10.0],
  ["NJ", "New Jersey", 9.3],
  ["VA", "Virginia", 8.7],
  ["WA", "Washington", 7.8],
  ["AZ", "Arizona", 7.4],
  ["TN", "Tennessee", 7.1],
  ["MA", "Massachusetts", 7.0],
  ["IN", "Indiana", 6.8],
  ["MD", "Maryland", 6.2],
  ["MO", "Missouri", 6.2],
  ["WI", "Wisconsin", 5.9],
  ["CO", "Colorado", 5.9],
  ["MN", "Minnesota", 5.7],
  ["SC", "South Carolina", 5.4],
  ["AL", "Alabama", 5.1],
  ["LA", "Louisiana", 4.6],
  ["KY", "Kentucky", 4.5],
  ["OR", "Oregon", 4.2],
  ["OK", "Oklahoma", 4.0],
  ["CT", "Connecticut", 3.6],
  ["UT", "Utah", 3.4],
  ["IA", "Iowa", 3.2],
  ["NV", "Nevada", 3.2],
  ["AR", "Arkansas", 3.1],
  ["MS", "Mississippi", 2.9],
  ["KS", "Kansas", 2.9],
  ["NM", "New Mexico", 2.1],
  ["NE", "Nebraska", 2.0],
  ["ID", "Idaho", 2.0],
  ["WV", "West Virginia", 1.8],
  ["HI", "Hawaii", 1.4],
  ["NH", "New Hampshire", 1.4],
  ["ME", "Maine", 1.4],
  ["MT", "Montana", 1.1],
  ["RI", "Rhode Island", 1.1],
  ["DE", "Delaware", 1.0],
  ["SD", "South Dakota", 0.9],
  ["ND", "North Dakota", 0.8],
  ["AK", "Alaska", 0.7],
  ["DC", "District of Columbia", 0.7],
  ["VT", "Vermont", 0.6],
  ["WY", "Wyoming", 0.6],
];
const shares = [0.17, 0.14, 0.27, 0.25, 0.17];
const states: State[] = totals.map(([state, name, millions], i) => {
  // A small, repeatable lean toward the young or the old, so the states do not all look alike
  const lean = Math.sin(i * 2.7) * 0.02;
  const mix = shares.map((s, k) => s + (k === 0 ? lean : k === 4 ? -lean : 0));
  return {
    state,
    name,
    under14: Math.round(millions * 1e6 * (mix[0] ?? 0)),
    age14to24: Math.round(millions * 1e6 * (mix[1] ?? 0)),
    age25to44: Math.round(millions * 1e6 * (mix[2] ?? 0)),
    age45to64: Math.round(millions * 1e6 * (mix[3] ?? 0)),
    age65plus: Math.round(millions * 1e6 * (mix[4] ?? 0)),
  };
});

const compact = new Intl.NumberFormat("en-US", { notation: "compact" });

// The chart draws around its own middle, so the pattern takes its radii from the chart.
function RadialDither() {
  const { innerRadius, outerRadius } = useRadialChart();
  return (
    <DitherPattern
      id="radial-dither"
      kind="radial"
      colors={colors}
      from={0.2}
      to={1}
      innerRadius={innerRadius}
      radius={outerRadius}
    />
  );
}

// Stacked radial bars dithered from sparse at the hub to solid at the rim. A `url()` fill does not paint a
// legend's swatch, so this one has no legend.
export default function RadialChartDitherExample() {
  return (
    <RadialChart
      angleType="band"
      data={states}
      xDataKey="state"
      series={series}
      maxValue="stacked"
      aria-label="سكان الولايات الأمريكية حسب الفئة العمرية"
    >
      <RadialDither />
      <RadialBar fadedOpacity={0.3} />
      <RadialAxis
        showCircle={false}
        valueTicks={[10e6, 20e6, 30e6, 40e6]}
        valueTickFormat={(v) => compact.format(v)}
      />
    </RadialChart>
  );
}
