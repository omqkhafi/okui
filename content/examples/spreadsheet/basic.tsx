"use client";

import { Spreadsheet } from "@/components/okui/spreadsheet";

const BUDGET = [
  ["Item", "Cost", "Count"],
  ["Paper", "12", "30"],
  ["Ink", "40", "6"],
  ["Desks", "220", "4"],
  ["Lamps", "35", "8"],
];

export default function SpreadsheetBasicExample() {
  return (
    <Spreadsheet
      aria-label="Budget"
      defaultValue={BUDGET}
      rows={14}
      columns={6}
      maxHeight={360}
      addRows
      exportable="budget.csv"
    />
  );
}
