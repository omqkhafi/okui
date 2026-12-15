import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Citation, type CitationSource } from "@/components/okui/citation";

const SOURCES: CitationSource[] = [
  {
    url: "https://www.honey-science.example/why-honey-never-spoils",
    title: "Why honey never spoils",
    description: "Low water content and an acidic pH keep microbes from growing in it.",
  },
  {
    url: "https://bees.example.org/honey",
    title: "Bees and the honey they make",
    description: "A worker makes about one twelfth of a teaspoon in her lifetime.",
  },
  {
    url: "https://archaeology.example.net/food",
    title: "Archaeology of food",
    description: "Sealed jars from tombs show honey stays safe for thousands of years.",
  },
  { url: "https://bees.example.org/honey", title: "Bees and the honey they make" },
];

// The button shows the first site and how many more. Pass `label` to write a number instead.
export default function CitationManyExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Several sources</CardTitle>
        <CardDescription>
          When more than one source backs a claim, the button says so with +2, and the card lists
          them all. The same address twice is listed once.
        </CardDescription>
      </CardHeader>
      <CardContent className="text-sm leading-7">
        <p>
          Honey does not spoil when it is sealed and kept dry, and jars found in ancient tombs were
          still edible.
          <Citation sources={SOURCES} />
        </p>
      </CardContent>
    </Card>
  );
}
