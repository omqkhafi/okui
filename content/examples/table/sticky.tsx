import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/okui/table";

const MONTHS = ["January", "February", "March", "April", "May", "June"];

const BRANCHES = ["Amman", "Beirut", "Cairo", "Doha", "Jeddah", "Muscat", "Rabat", "Tunis"];

export default function TableStickyExample() {
  return (
    <Table aria-label="Sales by branch" stickyHeader containerClassName="max-h-64 max-w-md">
      <TableHeader>
        <TableRow>
          <TableHead pin="start">Branch</TableHead>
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
