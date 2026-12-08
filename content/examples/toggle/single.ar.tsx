import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// One at a time. Pressing the pressed one clears it; deselectable={false} keeps one always pressed.
export default function ToggleSingleExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <ToggleGroup aria-label="العرض" variant="outline" defaultValue={["list"]}>
        <ToggleGroupItem value="list">قائمة</ToggleGroupItem>
        <ToggleGroupItem value="grid">شبكة</ToggleGroupItem>
        <ToggleGroupItem value="table">جدول</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup
        aria-label="المحاذاة"
        variant="outline"
        defaultValue={["start"]}
        deselectable={false}
      >
        <ToggleGroupItem value="start">البداية</ToggleGroupItem>
        <ToggleGroupItem value="center">الوسط</ToggleGroupItem>
        <ToggleGroupItem value="end">النهاية</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
