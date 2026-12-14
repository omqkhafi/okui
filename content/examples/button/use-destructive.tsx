"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { TrashIcon } from "@/lib/okui/icons/trash";

const PROJECTS = ["Old website", "Test workspace", "Archive 2024"];
const ROW =
  "flex items-center justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 text-sm transition-colors duration-700 motion-reduce:transition-none";

export default function ButtonUseDestructiveExample() {
  const [projects, setProjects] = useState(PROJECTS);
  const [removing, setRemoving] = useState<string[]>([]);

  // A removed row stays tinted for two seconds, then leaves.
  useEffect(() => {
    if (!removing.length) return;
    const timer = setTimeout(() => {
      setProjects((list) => list.filter((name) => !removing.includes(name)));
      setRemoving([]);
    }, 2000);
    return () => clearTimeout(timer);
  }, [removing]);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Projects</CardTitle>
        <CardDescription>Deleting a project takes its files with it.</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="flex min-h-36 flex-col gap-2">
          {projects.map((name) => {
            const gone = removing.includes(name);
            return (
              <li
                key={name}
                className={`${ROW} py-1.5 pe-1.5 ${gone ? "bg-destructive/15" : "bg-muted/50"}`}
              >
                <span className={gone ? "line-through" : undefined}>{name}</span>
                {gone ? (
                  <span className="px-2 py-1 font-medium text-destructive">Removed</span>
                ) : (
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => setRemoving((list) => [...list, name])}
                  >
                    <Icon icon={TrashIcon} data-icon="inline-start" />
                    Delete
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
        <p role="status" className="sr-only">
          {removing.length ? `Removed: ${removing.at(-1)}` : ""}
        </p>
      </CardContent>
      <CardFooter className="justify-end">
        <Button
          variant="ghost"
          disabled={projects.length === PROJECTS.length}
          focusableWhenDisabled
          onClick={() => setProjects(PROJECTS)}
        >
          Restore all
        </Button>
      </CardFooter>
    </Card>
  );
}
