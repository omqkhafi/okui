import { FolderAddIcon } from "@hugeicons/core-free-icons";

import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
} from "@/components/okui/empty-state";
import { Icon } from "@/components/okui/icon";

// The media is a box with an icon in it, a circle, or nothing but what you put in it: an image or an
// illustration, which sets its own size. It is decorative and hidden from assistive technology.
export default function EmptyStateMediaExample() {
  return (
    <div className="grid w-xl max-w-full grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-4">
      <EmptyState variant="outline" size="sm">
        <EmptyStateMedia>
          <Icon icon={FolderAddIcon} />
        </EmptyStateMedia>
        <EmptyStateTitle>Your own icon</EmptyStateTitle>
        <EmptyStateDescription>Any icon, in the box of the size.</EmptyStateDescription>
      </EmptyState>
      <EmptyState variant="outline" size="sm">
        <EmptyStateMedia shape="circle" />
        <EmptyStateTitle>A circle</EmptyStateTitle>
        <EmptyStateDescription>The folder is the default icon.</EmptyStateDescription>
      </EmptyState>
      <EmptyState variant="outline" size="sm">
        <EmptyStateMedia shape="none">
          <svg viewBox="0 0 96 64" className="h-16 w-24 text-muted-foreground" fill="none">
            <rect
              x="6"
              y="14"
              width="84"
              height="44"
              rx="6"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path d="M6 26h84" stroke="currentColor" strokeWidth="2" />
            <circle cx="48" cy="6" r="4" fill="currentColor" />
            <path d="M32 44h32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </EmptyStateMedia>
        <EmptyStateTitle>An illustration</EmptyStateTitle>
        <EmptyStateDescription>With no box, it sets its own size.</EmptyStateDescription>
      </EmptyState>
    </div>
  );
}
