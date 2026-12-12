import {
  buildHeatmapRowOpacity,
  HeatmapCells,
  HeatmapChart,
  HeatmapXAxis,
  HeatmapYAxis,
} from "@/components/okui/heatmap-chart";
import { HeatmapTooltip } from "@/components/okui/heatmap-chart-tooltip";

// سنة من أعمدة الأسابيع تبدأ بالأحد. ضع بياناتك هنا.
const data = Array.from({ length: 52 }, (_, week) => ({
  bin: week,
  bins: Array.from({ length: 7 }, (_, day) => {
    const noise = Math.abs(Math.sin((week * 7 + day + 1) * 12.9898) * 43758.5453) % 1;
    const count = noise < 0.35 ? 0 : Math.ceil((noise - 0.35) * 6);
    return { bin: day, count, date: new Date(2026, 0, 4 + week * 7 + day) };
  }),
}));

const rowOpacity = buildHeatmapRowOpacity((row) => row % 2 === 0, 0.5);

// كل صف ثانٍ، مع تسميته، بنصف القوة.
export default function HeatmapChartRowOpacityExample() {
  return (
    <HeatmapChart data={data} aria-label="المساهمات مع تخفيف الصفوف بالتناوب">
      <HeatmapCells rowOpacity={rowOpacity} />
      <HeatmapXAxis />
      <HeatmapYAxis rowOpacity={rowOpacity} />
      <HeatmapTooltip />
    </HeatmapChart>
  );
}
