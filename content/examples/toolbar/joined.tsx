import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator } from "@/components/okui/toolbar";

// `spacing={0}` on a group joins its controls into one segment: the outer corners keep their
// rounding and the inner edges are shared. Use `variant="outline"` so the join shows.
export default function ToolbarJoinedExample() {
  return (
    <Toolbar variant="outline" aria-label="Zoom and view">
      <ToolbarGroup spacing={0} aria-label="Zoom">
        <ToolbarButton aria-label="Zoom out">−</ToolbarButton>
        <ToolbarButton aria-label="Reset zoom">100%</ToolbarButton>
        <ToolbarButton aria-label="Zoom in">+</ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup spacing={0} aria-label="View">
        <ToolbarButton>List</ToolbarButton>
        <ToolbarButton>Grid</ToolbarButton>
      </ToolbarGroup>
    </Toolbar>
  );
}
