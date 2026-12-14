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
  { item: "دفاتر", left: 42 },
  { item: "أقلام رصاص", left: 310 },
  { item: "ملفات", left: 18 },
  { item: "أقلام تخطيط", left: 76 },
];

export default function TableDensityExample() {
  const [density, setDensity] = useState<TableDensity>("default");
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Segmented
        aria-label="ارتفاع الصف"
        size="sm"
        value={density}
        onValueChange={(next) => setDensity(next as TableDensity)}
      >
        <SegmentedItem value="compact">متراص</SegmentedItem>
        <SegmentedItem value="default">عادي</SegmentedItem>
        <SegmentedItem value="comfortable">مريح</SegmentedItem>
      </Segmented>
      <Table density={density} striped>
        <TableCaption>المتبقي في المخزن.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>الصنف</TableHead>
            <TableHead numeric>المتبقي</TableHead>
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
