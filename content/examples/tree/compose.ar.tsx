import { Icon } from "@/components/okui/icon";
import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemIcon,
  TreeItemIndicator,
  TreeItemLabel,
  TreeItemText,
} from "@/components/okui/tree";
import { FileIcon } from "@/lib/okui/icons/file";
import { FolderIcon } from "@/lib/okui/icons/folder";
import { FolderOpenIcon } from "@/lib/okui/icons/folder-open";

// The parts, put together by hand. An item with a group is a branch: the label names it and holds
// its arrow, icon and text, and the group holds its children. A row that is not a branch keeps the
// room of an arrow on its own (`leafSpace`), so the texts line up.
export default function TreeComposeExample() {
  return (
    <div className="w-72 max-w-full">
      <Tree aria-label="ملفات المشروع" defaultExpanded={["src"]}>
        <TreeItem value="src">
          <TreeItemLabel>
            <TreeItemIndicator />
            <TreeItemIcon
              icon={<Icon icon={FolderIcon} />}
              openIcon={<Icon icon={FolderOpenIcon} />}
            />
            <TreeItemText>المصدر</TreeItemText>
          </TreeItemLabel>
          <TreeGroup>
            <TreeItem value="src/index">
              <TreeItemLabel>
                <TreeItemIcon icon={<Icon icon={FileIcon} />} />
                <TreeItemText>الرئيسية.ts</TreeItemText>
              </TreeItemLabel>
            </TreeItem>
            <TreeItem value="src/app">
              <TreeItemLabel>
                <TreeItemIcon icon={<Icon icon={FileIcon} />} />
                <TreeItemText>التطبيق.tsx</TreeItemText>
              </TreeItemLabel>
            </TreeItem>
          </TreeGroup>
        </TreeItem>
        <TreeItem value="package.json">
          <TreeItemLabel>
            <TreeItemIcon icon={<Icon icon={FileIcon} />} />
            <TreeItemText>package.json</TreeItemText>
          </TreeItemLabel>
        </TreeItem>
      </Tree>
    </div>
  );
}
