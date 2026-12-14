"use client";

import { useState } from "react";

import { Segmented, SegmentedItem } from "@/components/okui/segmented";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type TableDensity,
} from "@/components/okui/table";

const STOCK = [
  { item: "Notebooks", left: 42 },
  { item: "Pencils", left: 310 },
  { item: "Folders", left: 18 },
  { item: "Markers", left: 76 },
];

export default function TableDensityExample() {
  const [density, setDensity] = useState<TableDensity>("default");
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Segmented
        aria-label="Row height"
        size="sm"
        value={density}
        onValueChange={(next) => setDensity(next as TableDensity)}
      >
        <SegmentedItem value="compact">Compact</SegmentedItem>
        <SegmentedItem value="default">Default</SegmentedItem>
        <SegmentedItem value="comfortable">Comfortable</SegmentedItem>
      </Segmented>
      <Table density={density} striped>
        <TableCaption>Stock left in the store room.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Item</TableHead>
            <TableHead numeric>Left</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {STOCK.map((row) => (
            <TableRow key={row.item}>
              <TableHead scope="row">{row.item}</TableHead>
              <TableCell numeric>{row.left}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
