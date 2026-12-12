"use client";

import { Tree } from "@/components/okui/tree";
import { useOutcome } from "@/docs/outcome"; // @outcome

const paths = [
  "المشروع/المصدر/الرئيسية.ts",
  "المشروع/المصدر/التنسيق.ts",
  "المشروع/المصدر/التحليل.ts",
  "المشروع/الصفحات/الرئيسية.tsx",
  "المشروع/الصفحات/من-نحن.tsx",
  "المشروع/الاختبارات/",
  "المشروع/package.json",
  "المشروع/tsconfig.json",
];
const files = new Set(paths.filter((path) => !path.endsWith("/")));

// `paths` turns file paths into folders and files, folders first; a path that ends in "/" is an
// empty folder. Selection follows the arrow keys (`activation="automatic"`), and Enter runs
// `onAction`. A Promise from it marks the row pending, which shows a spinner, until it settles.
export default function TreePathsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-72 max-w-full">
      <Tree
        aria-label="المشروع"
        paths={paths}
        icons
        defaultExpanded={["المشروع", "المشروع/المصدر"]}
        defaultValue="المشروع/المصدر/الرئيسية.ts"
        activation="automatic"
        onAction={async (value) => {
          if (!files.has(value)) return;
          await new Promise((resolve) => setTimeout(resolve, 600));
          outcome(`فُتح ${value}`); // @outcome
        }}
      />
    </div>
  );
}
