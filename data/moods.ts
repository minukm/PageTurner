import type { MoodDefinition } from "@/lib/types";

export const MOODS: MoodDefinition[] = [
  {
    id: "cozy",
    title: "Cozy & Comforting",
    subtitle: "Warm friendships, small towns, heartwarming arcs",
    emoji: "☕",
    searchTerms: ["cozy", "friendship", "small town", "heartwarming"],
  },
  {
    id: "mindBending",
    title: "Mind-Bending & Clever",
    subtitle: "Philosophical twists and unreliable narrators",
    emoji: "🧠",
    searchTerms: [
      "philosophical fiction",
      "time travel",
      "psychological fiction",
      "unreliable narrator",
    ],
  },
  {
    id: "pageTurner",
    title: "Fast-Paced Page-Turner",
    subtitle: "Suspense, heists, survival, and mystery",
    emoji: "⚡",
    searchTerms: ["suspense", "survival", "heist", "mystery"],
  },
  {
    id: "emotional",
    title: "Emotional & Tear-Jerker",
    subtitle: "Grief, family sagas, coming-of-age love",
    emoji: "💧",
    searchTerms: ["grief", "family saga", "coming of age", "love story"],
  },
  {
    id: "dark",
    title: "Dark & Atmospheric",
    subtitle: "Gothic dread, folk horror, noir shadows",
    emoji: "🌙",
    searchTerms: ["gothic fiction", "folk horror", "noir", "haunted"],
  },
  {
    id: "short",
    title: "Short & Punchy",
    subtitle: "Under 250 pages—finish it this weekend",
    emoji: "📖",
    searchTerms: ["novella", "short novel", "literary fiction"],
    shortReads: true,
  },
];

export function getMoodById(id: string): MoodDefinition | undefined {
  return MOODS.find((m) => m.id === id);
}