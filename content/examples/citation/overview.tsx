import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Citation } from "@/components/okui/citation";

// Put it right after the claim it backs, inside the text. The card lists each source with its title, site and a line of what it says.
export default function CitationOverviewExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>An answer with sources</CardTitle>
        <CardDescription>
          Rest the pointer on a source, or press it, for the page behind the claim.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm leading-7">
        <p>
          Honey does not spoil when it is sealed and kept dry, and jars found in ancient tombs were
          still edible.
          <Citation
            sources={[
              {
                url: "https://www.honey-science.example/why-honey-never-spoils",
                title: "Why honey never spoils",
                description: "Low water content and an acidic pH keep microbes from growing in it.",
              },
            ]}
          />
        </p>
        <p>
          A single teaspoon takes a worker bee her whole life to make, and she visits some two
          million flowers for a kilo.
          <Citation
            sources={[
              {
                url: "https://bees.example.org/honey",
                title: "Bees and the honey they make",
                description: "A worker makes about one twelfth of a teaspoon in her lifetime.",
              },
            ]}
          />
        </p>
      </CardContent>
    </Card>
  );
}
