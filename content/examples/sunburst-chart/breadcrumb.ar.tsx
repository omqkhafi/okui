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
        { name: "المؤسسات", value: 198 },
        { name: "المحترفون", value: 145 },
      ],
    },
    {
      name: "الخدمات",
      children: [
        { name: "الاستشارات", value: 160 },
        { name: "الدعم", value: 90 },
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

// The chart opens on one branch, so the trail shows where it is and leads back to the whole.
export default function SunburstChartBreadcrumbExample() {
  const [focusId, setFocusId] = useState(`${data.name} / المنتجات`);
  const { arcs } = buildArcs(data);

  return (
    <SunburstChart
      data={data}
      aria-label="الإيرادات مفتوحة على فرع"
      size={360}
      focusId={focusId}
      onFocusChange={setFocusId}
    >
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
