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

const weekendOpacity = buildHeatmapRowOpacity((row) => row >= 5, 0.35);

// تبقى البيانات تبدأ بالأحد، وweekStartDay يدوّر الصفوف المرسومة.
export default function HeatmapChartMondayFirstExample() {
  return (
    <HeatmapChart
      data={data}
      weekStartDay={1}
      aria-label="المساهمات من الاثنين مع تخفيف نهاية الأسبوع"
    >
      <HeatmapCells rowOpacity={weekendOpacity} />
      <HeatmapXAxis />
      <HeatmapYAxis tickFilter="all" labelFormat="initial" rowOpacity={weekendOpacity} />
      <HeatmapTooltip />
    </HeatmapChart>
  );
}
