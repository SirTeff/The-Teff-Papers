export const personalIdentityPaperSlug = "does-your-ai-know-who-you-are-or-who-you-have-been";

export const personalIdentityExperienceIds = [
  "changed-person",
  "undiscovered-things",
  "assistant-that-knows",
  "decisions-before-decision",
] as const;

export type PersonalIdentityExperienceId = (typeof personalIdentityExperienceIds)[number];

type MarkdownSegment = { type: "markdown"; content: string };
type ExperienceSegment = { type: "experience"; id: PersonalIdentityExperienceId };
export type InteractivePaperSegment = MarkdownSegment | ExperienceSegment;

const markerPattern = /<!--\s*interactive:([a-z0-9-]+)\s*-->/g;
const supported = new Set<string>(personalIdentityExperienceIds);

export function getInteractivePaperSegments(slug: string, content: string): InteractivePaperSegment[] | undefined {
  if (slug !== personalIdentityPaperSlug) return;

  const segments: InteractivePaperSegment[] = [];
  const seen = new Set<string>();
  let cursor = 0;

  for (const match of content.matchAll(markerPattern)) {
    const index = match.index;
    const id = match[1];
    if (index === undefined || !supported.has(id)) throw new Error(`Unsupported interactive paper marker: ${id}`);
    if (seen.has(id)) throw new Error(`Duplicate interactive paper marker: ${id}`);

    const markdown = content.slice(cursor, index).trim();
    if (markdown) segments.push({ type: "markdown", content: markdown });
    segments.push({ type: "experience", id: id as PersonalIdentityExperienceId });
    seen.add(id);
    cursor = index + match[0].length;
  }

  const trailing = content.slice(cursor).trim();
  if (trailing) segments.push({ type: "markdown", content: trailing });

  const missing = personalIdentityExperienceIds.filter((id) => !seen.has(id));
  if (missing.length) throw new Error(`Missing interactive paper markers: ${missing.join(", ")}`);
  return segments;
}

