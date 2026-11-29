import { POINTS } from "./constants";

export type GameUi = "word-rescue" | "numbers" | "matching" | "fill-in-blank" | "flashcards" | "verb-forms" | "word-list" | "ed-pronunciation" | "minimal-pairs" | "pronunciation-listening" | "irregular-verbs" | "gerund-infinitive" | "timeline-tenses" | "parts-of-speech" | "emotion-spin-wheel" | "cafe-catch-up" | "trivia-game" | "grammar-hospital" | "comparison-battle" | "verb-speed-round" | "sentence-builder" | "tense-path" | "sound-path" | "number-tower" | "unknown";

export interface ActivityMeta {
  id?: string;
  ui?: string | null;
  content?: string | null;
}

function gameUiFromJsonType(parsed: unknown): GameUi | null {
  if (!parsed || typeof parsed !== "object" || !("type" in parsed)) return null;
  const t = (parsed as Record<string, unknown>).type;
  switch (t) {
    case "word-rescue": return "word-rescue";
    case "numbers-game":
      return "numbers";
    case "ed-pronunciation":
      return "ed-pronunciation";
    case "minimal-pairs":
      return "minimal-pairs";
    case "pronunciation-listening":
      return "pronunciation-listening";
    case "irregular-verbs":
      return "irregular-verbs";
    case "gerund-infinitive":
      return "gerund-infinitive";
    case "timeline-tenses":
      return "timeline-tenses";
    case "parts-of-speech":
      return "parts-of-speech";
    case "emotion-spin-wheel":
      return "emotion-spin-wheel";
    case "cafe-catch-up":
      return "cafe-catch-up";
    case "trivia-game":
      return "trivia-game";
    case "grammar-hospital":
      return "grammar-hospital";
    case "comparison-battle":
      return "comparison-battle";
    case "verb-speed-round":
      return "verb-speed-round";
    case "sentence-builder":
      return "sentence-builder";
    case "tense-path":
      return "tense-path";
    case "sound-path":
      return "sound-path";
    case "number-tower":
      return "number-tower";
    default:
      return null;
  }
}

export function resolveActivityGameUi(activity?: ActivityMeta): GameUi {
  const content = activity?.content;
  const parsed = typeof content === "string" ? safeJsonParse(content) : null;
  // Structured JSON payloads must win over `ui` (e.g. ui: "flashcards" + type: "parts-of-speech" misroutes to FlashcardRenderer and can SSR/hydration mismatch with ResourceRenderer fallbacks).
  const fromJson = gameUiFromJsonType(parsed);
  if (fromJson) return fromJson;

  const ui = activity?.ui?.trim().toLowerCase();
  if (ui) {
    if (ui === "word-rescue") return "word-rescue";
    if (ui === "matching") return "matching";
    if (ui === "word-list" || ui === "wordlist" || ui === "list") return "word-list";
    if (ui === "numbers" || ui === "numbers-game") return "numbers";
    if (ui === "fill-in-blank" || ui === "fillblank") return "fill-in-blank";
    if (ui === "flashcards" || ui === "flashcard") return "flashcards";
    if (ui === "verb-forms" || ui === "verbforms") return "verb-forms";
    if (ui === "ed-pronunciation" || ui === "ed-sounds" || ui === "pronunciation") return "ed-pronunciation";
    if (ui === "minimal-pairs" || ui === "minimalpairs" || ui === "minimal-pairs-listening") return "minimal-pairs";
    if (ui === "pronunciation-listening" || ui === "sentence-listening") return "pronunciation-listening";
    if (ui === "irregular-verbs") return "irregular-verbs";
    if (ui === "gerund-infinitive" || ui === "gerunds-infinitives" || ui === "gerund-infinitive-patterns") return "gerund-infinitive";
    if (ui === "timeline-tenses" || ui === "timeline" || ui === "tenses-timeline") return "timeline-tenses";
    if (ui === "parts-of-speech" || ui === "pos-game") return "parts-of-speech";
    if (ui === "emotion-spin-wheel") return "emotion-spin-wheel";
    if (ui === "cafe-catch-up" || ui === "cafe-catchup" || ui === "discussion-deck") return "cafe-catch-up";
    if (ui === "trivia-game" || ui === "trivia" || ui === "group-trivia") return "trivia-game";
    if (ui === "grammar-hospital" || ui === "grammar-doctor" || ui === "fix-the-sentence") return "grammar-hospital";
    if (ui === "comparison-battle" || ui === "comparatives-superlatives" || ui === "comparative-superlative") return "comparison-battle";
    if (ui === "verb-speed-round" || ui === "speed-round" || ui === "verb-speed") return "verb-speed-round";
    if (ui === "sentence-builder") return "sentence-builder";
    if (ui === "tense-path") return "tense-path";
    if (ui === "sound-path") return "sound-path";
    if (ui === "number-tower") return "number-tower";
  }

  if (typeof content === "string") {
    if (content.includes("Q:") && content.includes("OPTIONS:")) {
      return "fill-in-blank";
    }
    if (content.includes("::")) {
      return "matching";
    }
    if (content.includes("Verb,V1,V1-3rd") || content.includes(".csv")) {
      return "verb-forms";
    }
  }

  return "flashcards";
}

function safeJsonParse(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function getActivityPoints(activityType: string, activity?: ActivityMeta): number {
  const type = activityType.toLowerCase();

  if (type === "game") {
    const gameUi = resolveActivityGameUi(activity);

    switch (gameUi) {
      case "word-rescue":
        return 0; // Dedicated transactional per-word awards; never generic completion points.
      case "matching":
        return POINTS.MATCHING_GAME;
      case "fill-in-blank":
        return POINTS.FILL_IN_BLANK;
      case "flashcards":
        return POINTS.FLASHCARDS;
      case "numbers":
        return POINTS.NUMBERS_GAME_EASY;
      case "verb-forms":
        return POINTS.MATCHING_GAME; // Use matching game points for now as it's similar complexity
      case "ed-pronunciation":
        return POINTS.ED_PRONUNCIATION;
      case "minimal-pairs":
        return POINTS.MINIMAL_PAIRS;
      case "pronunciation-listening":
        return POINTS.MINIMAL_PAIRS;
      case "timeline-tenses":
        return POINTS.TIMELINE_TENSES;
      case "emotion-spin-wheel":
        return POINTS.SPEAKING_ACTIVITY;
      case "cafe-catch-up":
        return POINTS.SPEAKING_ACTIVITY;
      case "trivia-game":
        return POINTS.SPEAKING_ACTIVITY;
      case "grammar-hospital":
        return POINTS.GRAMMAR_HOSPITAL;
      case "comparison-battle":
        return POINTS.ACTIVITY_COMPLETION;
      case "verb-speed-round":
        return POINTS.VERB_SPEED_ROUND;
      case "sentence-builder":
        return POINTS.SENTENCE_BUILDER;
      case "tense-path":
      case "sound-path":
      case "number-tower":
        return POINTS.PATH_ROUND;
      default:
        return POINTS.ACTIVITY_COMPLETION;
    }
  } else if (type === "writing") {
    return POINTS.TIMED_WRITING;
  } else if (type === "guide") {
    return POINTS.GRAMMAR_GUIDE;
  } else if (type === "speaking") {
    return POINTS.SPEAKING_ACTIVITY;
  } else if (type === "quiz") {
    return 0;
  } else if (type === "vocabulary") {
    // Vocabulary activities award points per type (handled per-type in progress API)
    // This is a fallback that shouldn't normally be used
    return POINTS.ACTIVITY_COMPLETION;
  }

  return POINTS.ACTIVITY_COMPLETION;
}

/**
 * Get points for a specific vocabulary type
 * Called when awarding points for individual vocab type completion
 */
export function getVocabularyTypePoints(vocabType: string): number {
  const vocabPoints: Record<string, number> = {
    'word-list': 5,
    'flashcards': 4,
    'matching': 5,
    'fill-blank': 7,
  };
  return vocabPoints[vocabType] || 5;
}

/**
 * Sentence Builder pays more for answers right on the first try. `accuracy`
 * is the percent of rule rounds solved before any rule card appeared.
 */
export function getSentenceBuilderPoints(accuracy?: number): number {
  if (accuracy === 100) return POINTS.SENTENCE_BUILDER_PERFECT;
  if (accuracy !== undefined && accuracy >= 80) return POINTS.SENTENCE_BUILDER_HIGH;
  return POINTS.SENTENCE_BUILDER;
}

/** Attempt identities dedupe rewards, but reports still aggregate the activity. */
export function activityAwardReportKey(reason: string | null): string {
  return (reason || "unknown").replace(/\|attempt:.*$/, "");
}
