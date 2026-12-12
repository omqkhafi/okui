"use client";

import { Tree } from "@/components/okui/tree";
import { useOutcome } from "@/docs/outcome"; // @outcome

const paths = [
  "src/index.ts",
  "src/lib/format.ts",
  "src/lib/parse.ts",
  "src/routes/home.tsx",
  "src/routes/about.tsx",
  "tests/",
  "package.json",
  "tsconfig.json",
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
        aria-label="Project"
        paths={paths}
        icons
        defaultExpanded={["src"]}
        defaultValue="src/index.ts"
        activation="automatic"
        onAction={async (value) => {
          if (!files.has(value)) return;
          await new Promise((resolve) => setTimeout(resolve, 600));
          outcome(`Opened ${value}`); // @outcome
        }}
      />
    </div>
  );
}
