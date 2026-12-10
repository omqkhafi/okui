import { Toggle } from "@/components/okui/toggle";

export default function ToggleStatesExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle variant="outline">متوقف</Toggle>
      <Toggle variant="outline" defaultPressed>
        مضغوط
      </Toggle>
      <Toggle variant="outline" disabled>
        معطّل
      </Toggle>
      <Toggle variant="outline" disabled defaultPressed>
        معطّل ومضغوط
      </Toggle>
    </div>
  );
}
