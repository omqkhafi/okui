import {
  ChoroplethBackground,
  ChoroplethChart,
  ChoroplethFeature,
  ChoroplethMarker,
  ChoroplethTooltip,
} from "@/components/okui/choropleth-chart";
import { unBoundaries, useUnWorld } from "./un-world";

const cities: { label: string; coordinates: [number, number] }[] = [
  { label: "London", coordinates: [-0.13, 51.51] },
  { label: "New York", coordinates: [-74.01, 40.71] },
  { label: "Tokyo", coordinates: [139.69, 35.69] },
  { label: "São Paulo", coordinates: [-46.63, -23.55] },
  { label: "Sydney", coordinates: [151.21, -33.87] },
];

// The view turns with the pointer. Click to fly in.
export default function ChoroplethChartPointerCameraExample() {
  const world = useUnWorld();
  if (!world) {
    return (
      <div
        className="ok-text flex w-full items-center justify-center text-sm text-muted-foreground"
        style={{ aspectRatio: "16 / 9" }}
      >
        Loading map data...
      </div>
    );
  }
  return (
    <ChoroplethChart
      data={world.countries}
      clickToZoom
      perspective={{
        overview: { view: "pointer", yaw: 14, tilt: 18 },
        focus: { view: "auto", tilt: 28 },
      }}
      aria-label="World map of countries"
    >
      <ChoroplethBackground hideOnFocus pattern="dots" />
      <ChoroplethFeature fill="var(--chart-scale-02)" />
      {unBoundaries(world)}
      {cities.map((city) => (
        <ChoroplethMarker
          key={city.label}
          color="var(--chart-line-primary)"
          glow={6}
          pulse="always"
          shape="pin"
          size={10}
          {...city}
        />
      ))}
      <ChoroplethTooltip />
    </ChoroplethChart>
  );
}
