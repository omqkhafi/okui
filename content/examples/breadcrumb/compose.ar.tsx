import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbText,
} from "@/components/okui/breadcrumb";

// The parts, for a layout of your own: a section with no page of its own, a link through `render`, and
// a separator that differs from the others.
export default function BreadcrumbComposeExample() {
  return (
    <Breadcrumb aria-label="موقعك الحالي">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#home">الرئيسية</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbText>الإعدادات</BreadcrumbText>
        </BreadcrumbItem>
        <BreadcrumbSeparator>/</BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbLink render={<a href="#billing" />}>الفوترة</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>الفواتير</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
