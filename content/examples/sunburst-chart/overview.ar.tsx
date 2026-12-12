import { Fragment, useState } from "react";

import {
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/okui/breadcrumb";
import {
  buildArcs,
  SunburstBreadcrumb,
  SunburstCenter,
  SunburstChart,
  SunburstHint,
  SunburstLabels,
  SunburstSegment,
  useSunburstBreadcrumbItems,
  type SunburstNode,
} from "@/components/okui/sunburst-chart";

const data: SunburstNode = {
  name: "الإيرادات",
  children: [
    {
      name: "المنتجات",
      children: [
        {
          name: "المؤسسات",
          children: [
            {
              name: "أمريكا الشمالية",
              children: [
                { name: "مباشر", value: 52 },
                { name: "الوسطاء", value: 38 },
              ],
            },
            { name: "أوروبا", value: 60 },
            { name: "آسيا", value: 48 },
          ],
        },
        {
          name: "المحترفون",
          children: [
            { name: "الفرق", value: 90 },
            { name: "الأفراد", value: 55 },
          ],
        },
        { name: "المبتدئة", value: 95 },
      ],
    },
    {
      name: "الخدمات",
      children: [
        {
          name: "الاستشارات",
          children: [
            { name: "الاستراتيجية", value: 72 },
            { name: "التنفيذ", value: 88 },
          ],
        },
        {
          name: "الدعم",
          children: [
            { name: "المميز", value: 48 },
            { name: "القياسي", value: 42 },
          ],
        },
        { name: "التدريب", value: 55 },
      ],
    },
    {
      name: "الشركاء",
      children: [
        { name: "الإحالات", value: 120 },
        { name: "المسوقون", value: 75 },
        {
          name: "الموزعون",
          children: [
            { name: "إقليمي", value: 64 },
            { name: "عالمي", value: 46 },
          ],
        },
      ],
    },
    {
      name: "أخرى",
      children: [
        { name: "التراخيص", value: 85 },
        { name: "الفعاليات", value: 42 },
      ],
    },
  ],
};

// The trail to the focused node, from the parts of a Breadcrumb. `zoomTo` goes back to a step.
function DrillBreadcrumb() {
  const { items, zoomTo } = useSunburstBreadcrumbItems();

  return (
    <BreadcrumbList>
      {items.map((item, index) => (
        <Fragment key={item.id}>
          {index > 0 ? <BreadcrumbSeparator /> : null}
          <BreadcrumbItem>
            {item.isCurrent ? (
              <BreadcrumbPage>{item.label}</BreadcrumbPage>
            ) : (
              <BreadcrumbLink onClick={() => zoomTo(item.id)}>{item.label}</BreadcrumbLink>
            )}
          </BreadcrumbItem>
        </Fragment>
      ))}
    </BreadcrumbList>
  );
}

// Four levels: click a segment to zoom in, the hub or the trail to come back. The focus is held here.
export default function SunburstChartOverviewExample() {
  const [focusId, setFocusId] = useState(data.name);
  const { arcs } = buildArcs(data);

  return (
    <SunburstChart data={data} size={440} focusId={focusId} onFocusChange={setFocusId}>
      <SunburstBreadcrumb>
        <DrillBreadcrumb />
      </SunburstBreadcrumb>
      {arcs.map((arc) => (
        <SunburstSegment index={arc.arcIndex} key={arc.id} />
      ))}
      <SunburstCenter />
      <SunburstLabels />
      <SunburstHint />
    </SunburstChart>
  );
}
