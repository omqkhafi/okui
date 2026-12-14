"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import {
  MatrixChart,
  type MatrixChartCell,
  type MatrixChartRow,
} from "@/components/okui/matrix-chart";
import { useEffect } from "react"; // @outcome
import { useOutcome } from "@/docs/outcome"; // @outcome

const returns: MatrixChartRow[] = [
  {
    id: "2021",
    label: "2021",
    values: [1.1, 4, -4, 6, 7, 5, 5, -2.1, -2.4, -1.6, -3.2, 0.8],
    total: 14,
  },
  {
    id: "2022",
    label: "2022",
    values: [1.4, -2.2, -4, -0.9, -2.6, -2.1, -1.4, -0.3, -7, 1.7, 0.6, 1.2],
    total: -14,
  },
  {
    id: "2023",
    label: "2023",
    values: [5, 0.9, 0.5, -1.8, 0.4, 5, 6, 4, 5, 5, -2.2, -0.9],
    total: 32,
  },
  {
    id: "2024",
    label: "2024",
    values: [-2.5, -2.3, -2.1, -2.4, 4, -2.2, 1.4, -2.6, -2.8, 4, -1, 1.5],
    total: -6,
  },
  {
    id: "2025",
    label: "2025",
    values: [4, -1.2, 2, -2, -2.4, -2.2, -2.5, 5, -2, -0.8, -5, -2.1],
    total: -8,
  },
];

export default function MatrixControlledExample() {
  const [value, setValue] = useState<MatrixChartCell | null>({ row: "2022", column: 8 });
  const outcome = useOutcome(); // @outcome
  useEffect(() => outcome(value), [value, outcome]); // @outcome
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={() => setValue({ row: "2023", column: 6 })}>
          Best month
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setValue(null)}>
          Clear
        </Button>
      </div>
      <MatrixChart
        rows={returns}
        selectable
        value={value}
        onValueChange={setValue}
        aria-label="Monthly returns"
      />
    </div>
  );
}
