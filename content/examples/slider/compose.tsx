import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@/components/okui/slider";

// The parts, for a layout of your own: the value beside a label, a thumb with something inside it.
export default function SliderComposeExample() {
  return (
    <Slider defaultValue={60} className="w-80 max-w-full">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Brightness</span>
        <SliderValue>{(state) => `${state.text}%`}</SliderValue>
      </div>
      <SliderControl>
        <SliderTrack>
          <SliderIndicator />
          <SliderThumb aria-label="Brightness" bubble />
        </SliderTrack>
      </SliderControl>
    </Slider>
  );
}
