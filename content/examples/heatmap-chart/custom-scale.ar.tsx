import {
  HeatmapCells,
  HeatmapChart,
  HeatmapInteractionBoundary,
  HeatmapInteractionProvider,
  HeatmapXAxis,
  HeatmapYAxis,
  type HeatmapLevelStyles,
} from "@/components/okui/heatmap-chart";
import { HeatmapLegend } from "@/components/okui/heatmap-chart-legend";
import { HeatmapTooltip } from "@/components/okui/heatmap-chart-tooltip";

// ستة أشهر من أعمدة الأسابيع، تبدأ بالأحد. ضع بياناتك هنا.
const data = Array.from({ length: 26 }, (_, week) => ({
  bin: week,
  bins: Array.from({ length: 7 }, (_, day) => {
    const noise = Math.abs(Math.sin((week * 7 + day + 1) * 12.9898) * 43758.5453) % 1;
    const count = noise < 0.35 ? 0 : Math.ceil((noise - 0.35) * 6);
    return { bin: day, count, date: new Date(2026, 0, 4 + week * 7 + day) };
  }),
}));

const levelStyles: HeatmapLevelStyles = [
  { color: "#0e7490" },
  { color: "#22d3ee" },
  { color: "#bef264" },
  { color: "#facc15" },
  { color: "#f97316" },
];

// ألوان من اختيارك، وكلماتك عند طرفي مفتاح الألوان المتدرج.
export default function HeatmapChartCustomScaleExample() {
  return (
    <HeatmapInteractionProvider>
      <HeatmapInteractionBoundary>
        <div className="flex w-full flex-col items-stretch gap-3">
          <HeatmapChart
            data={data}
            gap={3}
            levelStyles={levelStyles}
            aria-label="أزمنة الاستجابة حسب اليوم"
          >
            <HeatmapCells />
            <HeatmapXAxis />
            <HeatmapYAxis labelFormat="initial" />
            <HeatmapTooltip
              formatLabel={(count) => (count === 0 ? "لا طلبات" : `مستوى السرعة ${count} من 4`)}
            />
          </HeatmapChart>
          <HeatmapLegend
            align="center"
            fontSize={12}
            gap={3}
            lessLabel="أسرع"
            levelStyles={levelStyles}
            moreLabel="أبطأ"
            variant="gradient"
          />
        </div>
      </HeatmapInteractionBoundary>
    </HeatmapInteractionProvider>
  );
}
