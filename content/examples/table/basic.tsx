import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/okui/table";

const INVOICES = [
  { id: "INV-104", client: "Cedar Studio", amount: "1,240.00" },
  { id: "INV-105", client: "Palm Foods", amount: "860.50" },
  { id: "INV-106", client: "North Harbor", amount: "2,115.00" },
];

export default function TableBasicExample() {
  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>Invoices</CardTitle>
        <CardDescription>Sent this month.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table aria-label="Invoices">
          <TableHeader>
            <TableRow>
              <TableHead>Invoice</TableHead>
              <TableHead>Client</TableHead>
              <TableHead numeric>Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {INVOICES.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableHead scope="row">
                  <bdi>{invoice.id}</bdi>
                </TableHead>
                <TableCell>{invoice.client}</TableCell>
                <TableCell numeric>{invoice.amount}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={2}>Total</TableCell>
              <TableCell numeric>4,215.50</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </CardContent>
    </Card>
  );
}
