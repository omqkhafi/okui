import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator } from "@/components/okui/toolbar";

// `spacing={0}` on a group joins its controls into one segment: the outer corners keep their
// rounding and the inner edges are shared. Use `variant="outline"` so the join shows.
export default function ToolbarJoinedExample() {
  return (
    <Toolbar variant="outline" aria-label="التكبير والعرض">
      <ToolbarGroup spacing={0} aria-label="التكبير">
        <ToolbarButton aria-label="تصغير">−</ToolbarButton>
        <ToolbarButton aria-label="إعادة التكبير">100%</ToolbarButton>
        <ToolbarButton aria-label="تكبير">+</ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup spacing={0} aria-label="العرض">
        <ToolbarButton>قائمة</ToolbarButton>
        <ToolbarButton>شبكة</ToolbarButton>
      </ToolbarGroup>
    </Toolbar>
  );
}
