import {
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

// سطرك الخاص تحت التاريخ، ويوم يكبر حين تشير إليه.
export default function HeatmapChartTooltipExample() {
  return (
    <HeatmapChart data={data} aria-label="الإيداعات خلال السنة">
      <HeatmapCells inactiveOpacity={0.5} activeScale={1.25} />
      <HeatmapXAxis />
      <HeatmapYAxis />
      <HeatmapTooltip
        formatLabel={(count) => (count === 0 ? "يوم هادئ" : `عدد الإيداعات: ${count}`)}
      />
    </HeatmapChart>
  );
}
