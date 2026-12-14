import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/okui/table";

const MONTHS = ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران"];

const BRANCHES = ["عمّان", "بيروت", "القاهرة", "الدوحة", "جدة", "مسقط", "الرباط", "تونس"];

export default function TableStickyExample() {
  return (
    <Table aria-label="المبيعات حسب الفرع" stickyHeader containerClassName="max-h-64 max-w-md">
      <TableHeader>
        <TableRow>
          <TableHead pin="start">الفرع</TableHead>
          {MONTHS.map((month) => (
            <TableHead key={month} numeric>
              {month}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {BRANCHES.map((branch, at) => (
          <TableRow key={branch}>
            <TableHead scope="row" pin="start">
              {branch}
            </TableHead>
            {MONTHS.map((month, index) => (
              <TableCell key={month} numeric>
                {((at + 3) * (index + 5) * 137).toLocaleString("en")}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
