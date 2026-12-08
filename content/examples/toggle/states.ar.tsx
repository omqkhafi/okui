import { Toggle } from "@/components/okui/toggle";

export default function ToggleStatesExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle>متوقف</Toggle>
      <Toggle defaultPressed>مضغوط</Toggle>
      <Toggle disabled>معطّل</Toggle>
      <Toggle disabled defaultPressed>
        معطّل، مضغوط
      </Toggle>
    </div>
  );
}
