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
  name: "Revenue",
  children: [
    {
      name: "Product",
      children: [
        {
          name: "Enterprise",
          children: [
            {
              name: "North America",
              children: [
                { name: "Direct", value: 52 },
                { name: "Channel", value: 38 },
              ],
            },
            { name: "EMEA", value: 60 },
            { name: "APAC", value: 48 },
          ],
        },
        {
          name: "Pro",
          children: [
            { name: "Teams", value: 90 },
            { name: "Solo", value: 55 },
          ],
        },
        { name: "Starter", value: 95 },
      ],
    },
    {
      name: "Services",
      children: [
        {
          name: "Consulting",
          children: [
            { name: "Strategy", value: 72 },
            { name: "Implementation", value: 88 },
          ],
        },
        {
          name: "Support",
          children: [
            { name: "Premium", value: 48 },
            { name: "Standard", value: 42 },
          ],
        },
        { name: "Training", value: 55 },
      ],
    },
    {
      name: "Partners",
      children: [
        { name: "Referrals", value: 120 },
        { name: "Affiliates", value: 75 },
        {
          name: "Resellers",
          children: [
            { name: "Regional", value: 64 },
            { name: "Global", value: 46 },
          ],
        },
      ],
    },
    {
      name: "Other",
      children: [
        { name: "Licensing", value: 85 },
        { name: "Events", value: 42 },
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
