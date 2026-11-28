import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import matter from "gray-matter";
import {
  getInteractivePaperSegments,
  personalIdentityExperienceIds,
  personalIdentityPaperSlug,
} from "../src/lib/interactive-papers.ts";

const root = new URL("../", import.meta.url);
const paperUrl = new URL(`src/content/papers/${personalIdentityPaperSlug}.md`, root);

test("the published personal identity paper contains each supported interactive experience once", async () => {
  const { data, content } = matter(await readFile(paperUrl, "utf8"));
  assert.equal(data.status, "published");
  assert.equal(data.category, "The Future Is Personal");
  assert.equal((content.match(/— Teff/g) ?? []).length, 1);

  const segments = getInteractivePaperSegments(data.slug, content);
  assert(segments);
  assert.deepEqual(
    segments.filter(({ type }) => type === "experience").map(({ id }) => id),
    personalIdentityExperienceIds,
  );
  assert.equal(segments.filter(({ type }) => type === "markdown").length, 5);
});

test("unsupported papers retain the normal Markdown rendering path", () => {
  assert.equal(getInteractivePaperSegments("why-personal-ai-needs-memory", "Text"), undefined);
});

test("interactive client code does not persist or transmit reader selections", async () => {
  const source = await readFile(new URL("src/components/papers/PersonalIdentityInteraction.tsx", root), "utf8");
  assert.doesNotMatch(source, /fetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|document\.cookie/);
});

test("private editorial artifacts are absent from public and content directories", async () => {
  for (const directory of ["public/", "src/content/"]) {
    const files = await readdir(new URL(directory, root), { recursive: true });
    assert(!files.some((file) => /PART_TWO_RESEARCH_NOTE|PRE_EDITORIAL_REFINED_WORKING_DRAFT|PREVIOUS_EDITORIAL_PREVIEW|OWNER_MANUSCRIPT_SUPERSEDED/i.test(file)), directory);
  }
});

