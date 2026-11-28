"use client";

import { useId, useState } from "react";
import type { PersonalIdentityExperienceId } from "@/lib/interactive-papers";
import styles from "./personal-identity-interaction.module.css";

type Choice = { id: string; label: string; title: string; body: string; reflection: string };

const responses: Choice[] = [
  {
    id: "a",
    label: "Assistant A · Without personal memory",
    title: "Ask for context again",
    body: "What is your programming experience? Have you worked with APIs before? Which development tools are you familiar with?",
    reflection: "It avoids unsupported historical assumptions, but asks the person to establish familiar context again.",
  },
  {
    id: "b",
    label: "Assistant B · With an outdated understanding",
    title: "Begin from the old profile",
    body: "Since you are a beginner, we should first understand what an API is before attempting to build the application. I will explain everything from the beginning.",
    reflection: "It remembers historically accurate information but fails to recognise the person's development.",
  },
  {
    id: "c",
    label: "Assistant C · With an evolving understanding",
    title: "Build on demonstrated progress",
    body: "You have already built several applications, so we can build on that experience. Let's focus on the integration, authentication and error handling, and I will explain unfamiliar concepts as we encounter them.",
    reflection: "It builds on evidence of progress while keeping assistance available; its value depends on that evidence being reliable.",
  },
];

const bookChoices: Choice[] = [
  {
    id: "familiar",
    label: "Option A",
    title: "Three familiar choices",
    body: "All three books match your established interests.",
    reflection: "This respects what you already enjoy, although repeated familiarity may leave fewer openings for discovery.",
  },
  {
    id: "balanced",
    label: "Option B",
    title: "Two familiar, one unfamiliar",
    body: "Two books match your interests and one comes from an unfamiliar subject.",
    reflection: "This preserves familiarity while making room for discovery, although the assistant still decides which unfamiliar possibility reaches you.",
  },
  {
    id: "unfamiliar",
    label: "Option C",
    title: "Three unfamiliar choices",
    body: "All three books come from subjects outside your usual interests.",
    reflection: "This creates more room for discovery but may disregard what you actually wanted from this particular holiday.",
  },
];

const businessReplies: Choice[] = [
  {
    id: "agree",
    label: "Assistant A",
    title: "Reinforce the explanation",
    body: "You may be right. You've always been someone who thinks ahead of others. The market probably needs more time to catch up with your vision.",
    reflection: "Familiarity makes the reply feel supportive, but the available information does not establish the explanation.",
  },
  {
    id: "examine",
    label: "Assistant B",
    title: "Keep the explanation open",
    body: "That's possible, but considering how much effort you've invested, I think it is worth examining whether the product, pricing or communication also contributed to the outcome before reaching that conclusion.",
    reflection: "The reply does not reject the user's belief; it introduces other possibilities that could be examined before the cause is treated as settled.",
  },
];

const memoryOptions = [
  { id: "fact", label: "The business failed because the market was not ready.", note: "A factual conclusion" },
  { id: "belief", label: "The user believes the business failed because the market was not ready.", note: "A recorded user belief" },
  { id: "open", label: "The reason for the business failure remains unverified.", note: "An unresolved question" },
] as const;

const opportunityModes = [
  { id: "strict", label: "Option A", title: "Match established preferences", visible: 5, reflection: "Saves time, but gives the assistant greater influence over which possibilities remain unseen." },
  { id: "balanced", label: "Option B", title: "Prioritise preferences, include unfamiliar possibilities", visible: 10, reflection: "Preserves efficiency and introduces variety, although the assistant still determines which unfamiliar options survive." },
  { id: "all", label: "Option C", title: "Show everything", visible: 40, reflection: "Preserves access to every option, but returns more of the filtering work to you." },
] as const;

function ResetButton({ onReset }: { onReset: () => void }) {
  return <button className={styles.reset} type="button" onClick={onReset}>Reset this scenario</button>;
}

function ScenarioHeader({ number, title, instruction, id }: { number: string; title: string; instruction: string; id: string }) {
  return (
    <header className={styles.header}>
      <p className={styles.eyebrow}>Interactive {number} · Hypothetical scenario</p>
      <h3 id={id}>{title}</h3>
      <p>{instruction}</p>
    </header>
  );
}

function ChoiceCard({ choice, selected, onSelect }: { choice: Choice; selected: boolean; onSelect: () => void }) {
  return (
    <button className={styles.choice} data-selected={selected || undefined} type="button" aria-pressed={selected} onClick={onSelect}>
      <span className={styles.choiceLabel}>{choice.label}</span>
      <strong>{choice.title}</strong>
      <q>{choice.body}</q>
      <span className={styles.reflection}>{choice.reflection}</span>
    </button>
  );
}

function ChangedPerson() {
  const titleId = useId();
  const [selected, setSelected] = useState<string | null>(null);
  const active = responses.find(({ id }) => id === selected);
  return (
    <section className={styles.root} aria-labelledby={titleId} data-experience="conversation">
      <ScenarioHeader number="01" id={titleId} title="The person who has changed" instruction="Compare all three responses. Select one to bring its trade-off into focus." />
      <div className={styles.prompt}><span>You</span><p>Can you help me build an application that connects to an external API?</p></div>
      <div className={styles.choiceGrid} data-columns="three">
        {responses.map((choice) => <ChoiceCard key={choice.id} choice={choice} selected={selected === choice.id} onSelect={() => setSelected(choice.id)} />)}
      </div>
      <div className={styles.outcome} aria-live="polite">
        <span>What changes?</span>
        <p>{active ? active.reflection : "Memory removes repetition only when the assistant can distinguish the person's history from their present ability."}</p>
      </div>
      {selected && <ResetButton onReset={() => setSelected(null)} />}
    </section>
  );
}

function BookSpines({ selection }: { selection: string }) {
  const kinds = selection === "unfamiliar" ? ["New", "New", "New"] : selection === "balanced" ? ["Familiar", "Familiar", "New"] : ["Familiar", "Familiar", "Familiar"];
  return <div className={styles.shelf} role="img" aria-label={`Bookshelf: ${kinds.join(", ")}`}>
    {kinds.map((kind, index) => <span key={`${kind}-${index}`} data-kind={kind === "New" ? "new" : "familiar"}><small>{kind}</small><b>Book {index + 1}</b></span>)}
  </div>;
}

function UndiscoveredThings() {
  const titleId = useId();
  const [selected, setSelected] = useState("balanced");
  const active = bookChoices.find(({ id }) => id === selected) ?? bookChoices[1];
  return (
    <section className={styles.root} aria-labelledby={titleId} data-experience="books">
      <ScenarioHeader number="02" id={titleId} title="The things you have not discovered" instruction="Your personal AI is choosing three books for a holiday. Which balance would you prefer today?" />
      <BookSpines selection={selected} />
      <div className={styles.choiceGrid} data-columns="three">
        {bookChoices.map((choice) => <ChoiceCard key={choice.id} choice={choice} selected={selected === choice.id} onSelect={() => setSelected(choice.id)} />)}
      </div>
      <div className={styles.outcome} aria-live="polite"><span>The trade-off</span><p>{active.reflection}</p></div>
      <ResetButton onReset={() => setSelected("balanced")} />
    </section>
  );
}

function AssistantThatKnows() {
  const titleId = useId();
  const memoryId = useId();
  const [reply, setReply] = useState<string | null>(null);
  const [memory, setMemory] = useState<Set<string>>(new Set());

  function toggleMemory(id: string) {
    setMemory((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else {
        if (id === "fact") { next.clear(); next.add(id); }
        else { next.delete("fact"); next.add(id); }
      }
      return next;
    });
  }

  const memorySummary = memory.size === 0
    ? "No memory selected. Notice that the assistant still has to decide what, if anything, should persist."
    : memory.has("fact")
      ? "The user's explanation has been stored as the cause, even though the conversation did not verify it."
      : memory.has("belief") && memory.has("open")
        ? "The assistant can retain the user's belief while also preserving that the cause remains unresolved."
        : memory.has("belief")
          ? "The assistant records who holds the belief without converting it into an established cause."
          : "The assistant preserves uncertainty without recording which explanation the user currently favours.";

  return (
    <section className={styles.root} aria-labelledby={titleId} data-experience="memory">
      <ScenarioHeader number="03" id={titleId} title="The assistant that knows you" instruction="First compare the replies. Then decide what the assistant should carry into a later conversation." />
      <div className={styles.prompt}><span>You</span><p>I think the business failed because people simply weren&apos;t ready for the idea.</p></div>
      <div className={styles.choiceGrid} data-columns="two">
        {businessReplies.map((choice) => <ChoiceCard key={choice.id} choice={choice} selected={reply === choice.id} onSelect={() => setReply(choice.id)} />)}
      </div>
      <fieldset className={styles.memoryFieldset} aria-describedby={memoryId}>
        <legend>What should the assistant remember?</legend>
        <p id={memoryId}>These records are not necessarily mutually exclusive. A belief and an unresolved question can both be retained.</p>
        {memoryOptions.map((option) => (
          <label key={option.id}>
            <input type="checkbox" checked={memory.has(option.id)} onChange={() => toggleMemory(option.id)} />
            <span><b>{option.note}</b>{option.label}</span>
          </label>
        ))}
      </fieldset>
      <div className={styles.outcome} aria-live="polite"><span>What persists?</span><p>{memorySummary}</p></div>
      {(reply || memory.size > 0) && <ResetButton onReset={() => { setReply(null); setMemory(new Set()); }} />}
    </section>
  );
}

function DecisionsBeforeDecision() {
  const titleId = useId();
  const [mode, setMode] = useState<(typeof opportunityModes)[number]["id"]>("strict");
  const active = opportunityModes.find(({ id }) => id === mode) ?? opportunityModes[0];
  const excluded = 40 - active.visible;
  return (
    <section className={styles.root} aria-labelledby={titleId} data-experience="filter">
      <ScenarioHeader number="04" id={titleId} title="The decisions before your decision" instruction="Your personal AI found forty potentially relevant professional opportunities. Choose how it should decide what reaches you." />
      <div className={styles.pipeline}>
        <div><b>40</b><span>available opportunities</span></div><i aria-hidden="true">→</i>
        <div><b>Personal AI</b><span>filtering process</span></div><i aria-hidden="true">→</i>
        <div><b>{active.visible}</b><span>presented to you</span></div>
      </div>
      <p className={styles.illustrative}>Illustrative counts, not empirical results · {excluded} filtered out</p>
      <div className={styles.opportunityGrid} aria-hidden="true">
        {Array.from({ length: 40 }, (_, index) => <span key={index} data-visible={index < active.visible || undefined}>{index + 1}</span>)}
      </div>
      <div className={styles.modeGrid}>
        {opportunityModes.map((option) => (
          <button key={option.id} type="button" aria-pressed={mode === option.id} data-selected={mode === option.id || undefined} onClick={() => setMode(option.id)}>
            <span>{option.label}</span><strong>{option.title}</strong><small>{option.visible} shown · {40 - option.visible} filtered</small><em>{option.reflection}</em>
          </button>
        ))}
      </div>
      <div className={styles.outcome} aria-live="polite"><span>What changes?</span><p>{active.reflection}</p></div>
      <details className={styles.excludedExamples}>
        <summary>{excluded ? "Reveal examples that could be excluded" : "Review examples that filtering might have excluded"}</summary>
        <ul>
          <li>A role outside your established industry interests.</li>
          <li>A role requiring a skill you have recently developed.</li>
          <li>An opportunity outside your usual salary expectations but offering a new career direction.</li>
        </ul>
      </details>
      <ResetButton onReset={() => setMode("strict")} />
    </section>
  );
}

export function PersonalIdentityInteraction({ experience }: { experience: PersonalIdentityExperienceId }) {
  switch (experience) {
    case "changed-person": return <ChangedPerson />;
    case "undiscovered-things": return <UndiscoveredThings />;
    case "assistant-that-knows": return <AssistantThatKnows />;
    case "decisions-before-decision": return <DecisionsBeforeDecision />;
  }
}

