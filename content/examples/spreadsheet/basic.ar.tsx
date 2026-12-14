"use client";

import { Spreadsheet } from "@/components/okui/spreadsheet";

const BUDGET = [
  ["البند", "التكلفة", "العدد"],
  ["ورق", "12", "30"],
  ["حبر", "40", "6"],
  ["مكاتب", "220", "4"],
  ["مصابيح", "35", "8"],
];

export default function SpreadsheetBasicExample() {
  return (
    <Spreadsheet
      aria-label="الميزانية"
      defaultValue={BUDGET}
      rows={14}
      columns={6}
      maxHeight={360}
      addRows
      exportable="budget.csv"
    />
  );
}
