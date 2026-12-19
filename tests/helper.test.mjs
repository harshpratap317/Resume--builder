import test from "node:test";
import assert from "node:assert/strict";
import { entriesToMarkdown } from "../app/lib/helper.js";
import { entrySchema, contactSchema } from "../app/lib/schema.js";

test("entriesToMarkdown returns empty string for no entries", () => {
  assert.equal(entriesToMarkdown([], "Projects"), "");
  assert.equal(entriesToMarkdown(undefined, "Projects"), "");
});

test("entriesToMarkdown renders heading, date range and Present", () => {
  const md = entriesToMarkdown(
    [
      { title: "Dev", organization: "Acme", startDate: "Jan 2023", endDate: "", current: true, description: "Built things" },
      { title: "Intern", organization: "Foo", startDate: "Jan 2022", endDate: "Mar 2022", current: false, description: "Learned" },
    ],
    "Work Experience"
  );
  assert.match(md, /^## Work Experience/);
  assert.match(md, /### Dev @ Acme\nJan 2023 - Present/);
  assert.match(md, /### Intern @ Foo\nJan 2022 - Mar 2022/);
});

test("entrySchema requires an end date unless current", () => {
  const base = { title: "T", organization: "O", startDate: "2023-01", description: "D" };
  assert.equal(entrySchema.safeParse({ ...base, current: false }).success, false);
  assert.equal(entrySchema.safeParse({ ...base, current: true }).success, true);
  assert.equal(entrySchema.safeParse({ ...base, endDate: "2023-05", current: false }).success, true);
});

test("contactSchema validates email", () => {
  assert.equal(contactSchema.safeParse({ email: "nope" }).success, false);
  assert.equal(contactSchema.safeParse({ email: "a@b.co" }).success, true);
});
