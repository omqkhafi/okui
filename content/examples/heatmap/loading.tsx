import { Heatmap } from "@/components/okui/heatmap";

// While the data is on the way, `loading` shows the grid as a pulsing placeholder.
export default function HeatmapLoadingExample() {
  return <Heatmap data={{}} year={2026} loading aria-label="Contributions" />;
}
