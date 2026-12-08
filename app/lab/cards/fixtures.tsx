// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Avatar, AvatarBadge, AvatarFallback } from "@/components/okui/avatar";
import { Button } from "@/components/okui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  cardTargetClass,
} from "@/components/okui/card";
import { Checkbox } from "@/components/okui/checkbox";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";
import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";

// What a control inside a card needs to stretch over it: it must not be positioned, and a press
// must not scale it, or the overlay would shrink to the control while the pointer is down.
const TARGET = `${cardTargetClass} static active:transform-none!`;

export function Fixtures() {
  const [clicks, setClicks] = React.useState(0);
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 p-6">
      <h1 className="text-2xl font-semibold">Card fixtures</h1>

      <section aria-label="Sizes and variants" className="grid grid-cols-2 gap-4">
        <Card data-testid="card-default">
          <CardHeader>
            <CardTitle>Default</CardTitle>
            <CardDescription>24 px</CardDescription>
          </CardHeader>
          <CardContent>Content</CardContent>
          <CardFooter>Footer</CardFooter>
        </Card>
        <Card size="sm" data-testid="card-sm">
          <CardHeader>
            <CardTitle>Small</CardTitle>
            <CardDescription>16 px</CardDescription>
          </CardHeader>
          <CardContent>Content</CardContent>
          <CardFooter>Footer</CardFooter>
        </Card>
        <Card variant="muted" data-testid="card-muted">
          <CardHeader>
            <CardTitle>Muted</CardTitle>
          </CardHeader>
        </Card>
        <Card data-testid="card-bare">Content with no parts</Card>
      </section>

      <section aria-label="Header" className="flex flex-col gap-4">
        <Card data-testid="card-action">
          <CardHeader data-testid="header-action">
            <CardTitle data-testid="title-action">Notifications</CardTitle>
            <CardDescription data-testid="description-action">
              Choose what you hear.
            </CardDescription>
            <CardAction data-testid="action">
              <Button size="sm" variant="outline">
                Edit
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent data-testid="content-action">Content</CardContent>
          <CardFooter data-testid="footer-action" className="justify-between">
            <span data-testid="footer-first">First</span>
            <span data-testid="footer-last">Last</span>
          </CardFooter>
        </Card>
        <Card data-testid="card-headings">
          <CardHeader>
            <CardTitle data-testid="title-div">A div</CardTitle>
            <CardTitle as="h2" data-testid="title-h2">
              Level two
            </CardTitle>
            <CardTitle as="h3" data-testid="title-h3">
              Level three
            </CardTitle>
            <CardTitle as="h4" data-testid="title-h4">
              Level four
            </CardTitle>
          </CardHeader>
        </Card>
        <Card data-testid="card-avatar">
          <CardHeader>
            <Avatar name="Ada Lovelace">
              <AvatarFallback />
              <AvatarBadge label="Online" data-testid="card-dot" />
            </Avatar>
          </CardHeader>
        </Card>
      </section>

      <section aria-label="Interactive" className="grid grid-cols-2 gap-4">
        <Card interactive data-testid="card-link">
          <CardHeader>
            <CardTitle>
              <a href="#profile" className={TARGET} data-testid="link">
                Profile
              </a>
            </CardTitle>
            <CardDescription>The whole card is the link.</CardDescription>
          </CardHeader>
        </Card>
        <Card interactive data-testid="card-button">
          <CardHeader>
            <CardTitle>
              <Button
                variant="link"
                className={`${TARGET} h-auto p-0`}
                onClick={() => setClicks((n) => n + 1)}
                data-testid="stretched"
              >
                Open
              </Button>
            </CardTitle>
          </CardHeader>
        </Card>
        <Card interactive data-testid="card-text-only">
          <CardHeader>
            <CardTitle>Interactive, no control</CardTitle>
          </CardHeader>
        </Card>
        <Card data-testid="card-static">
          <CardHeader>
            <CardTitle>Not interactive</CardTitle>
          </CardHeader>
        </Card>
        <span data-testid="clicks">{clicks}</span>
      </section>

      <section aria-label="Selected" className="grid grid-cols-3 gap-4">
        <Card selected data-testid="card-selected">
          <CardHeader>
            <CardTitle>Selected</CardTitle>
          </CardHeader>
        </Card>
        <Card selected={false} data-testid="card-unselected">
          <CardHeader>
            <CardTitle>Not selected</CardTitle>
          </CardHeader>
        </Card>
        <Card interactive selected data-testid="card-selected-interactive">
          <CardHeader>
            <CardTitle>Selected, interactive</CardTitle>
          </CardHeader>
        </Card>
      </section>

      <section aria-label="Choice cards" className="flex flex-col gap-6">
        <Card interactive selected="auto" data-testid="choice-checkbox">
          <CardContent>
            <Field name="updates" orientation="horizontal">
              <Checkbox className={TARGET} data-testid="choice-checkbox-control" />
              <FieldContent>
                <FieldLabel>Product updates</FieldLabel>
                <FieldDescription>News about new releases.</FieldDescription>
              </FieldContent>
            </Field>
          </CardContent>
        </Card>

        <RadioGroup aria-label="Plan" defaultValue="pro" className="grid-cols-3">
          {["free", "pro", "team"].map((value) => (
            <Card key={value} interactive selected="auto" size="sm" data-testid={`choice-${value}`}>
              <CardContent>
                <Field orientation="horizontal">
                  <RadioGroupItem
                    value={value}
                    className={TARGET}
                    data-testid={`choice-${value}-control`}
                  />
                  <FieldContent>
                    <FieldLabel>{value}</FieldLabel>
                    <FieldDescription>A plan.</FieldDescription>
                  </FieldContent>
                </Field>
              </CardContent>
            </Card>
          ))}
        </RadioGroup>
      </section>
    </main>
  );
}
