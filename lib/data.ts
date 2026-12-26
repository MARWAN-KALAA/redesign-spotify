export type Mood = {
  id: string;
  name: string;
  arabic?: boolean;
  tagline: string;
  tracks: number;
  /** gradient stops for cover art */
  from: string;
  via: string;
  to: string;
  /** soft tint washed over the featured card */
  tint: string;
  accent: string;
};

export type Track = {
  id: string;
  title: string;
  artist: string;
  moodId: string;
  duration: number; // seconds (simulated)
  plays: string;
  genre: string;
  bpm: number;
  from: string;
  via: string;
  to: string;
  art: "sun" | "waves" | "rings" | "peaks" | "moon" | "grid";
};

export const MOODS: Mood[] = [
  {
    id: "3am",
    name: "3AM Thoughts",
    tagline: "For the thoughts that only visit at night",
    tracks: 24,
    from: "#312E81",
    via: "#7C3AED",
    to: "#F472B6",
    tint: "#EDE9FE",
    accent: "#7C3AED",
  },
  {
    id: "agadir",
    name: "Sunday in Agadir",
    tagline: "Slow mornings, sea air, no plans",
    tracks: 18,
    from: "#F59E0B",
    via: "#F97316",
    to: "#EF4444",
    tint: "#FEF3C7",
    accent: "#EA580C",
  },
  {
    id: "gym",
    name: "Gym Mode",
    tagline: "No talking. Just reps.",
    tracks: 31,
    from: "#065F46",
    via: "#1ED760",
    to: "#C6FF3D",
    tint: "#DCFCE7",
    accent: "#16A34A",
  },
  {
    id: "bahr",
    name: "طريق البحر",
    arabic: true,
    tagline: "The coastal road, windows down",
    tracks: 21,
    from: "#0E7490",
    via: "#06B6D4",
    to: "#38BDF8",
    tint: "#CFFAFE",
    accent: "#0891B2",
  },
];

export const TRACKS: Track[] = [
  {
    id: "neon-medina",
    title: "Neon Medina",
    artist: "Yassine Ray",
    moodId: "gym",
    duration: 214,
    plays: "4.2M",
    genre: "Electro Chaabi",
    bpm: 128,
    from: "#065F46",
    via: "#1ED760",
    to: "#C6FF3D",
    art: "sun",
  },
  {
    id: "3am-rewind",
    title: "3AM Rewind",
    artist: "Lina Sol",
    moodId: "3am",
    duration: 187,
    plays: "3.8M",
    genre: "Dream Pop",
    bpm: 92,
    from: "#312E81",
    via: "#7C3AED",
    to: "#F472B6",
    art: "moon",
  },
  {
    id: "salt-static",
    title: "Salt & Static",
    artist: "Atlas Club",
    moodId: "bahr",
    duration: 203,
    plays: "3.1M",
    genre: "Indie Wave",
    bpm: 112,
    from: "#0E7490",
    via: "#06B6D4",
    to: "#38BDF8",
    art: "waves",
  },
  {
    id: "sunday-tajine",
    title: "Sunday Tajine",
    artist: "Salma Blue",
    moodId: "agadir",
    duration: 176,
    plays: "2.7M",
    genre: "Soul Funk",
    bpm: 98,
    from: "#F59E0B",
    via: "#F97316",
    to: "#EF4444",
    art: "rings",
  },
  {
    id: "casa-mono",
    title: "Casa Mono",
    artist: "Nour Waves",
    moodId: "3am",
    duration: 229,
    plays: "2.4M",
    genre: "Lo-fi Raï",
    bpm: 84,
    from: "#1E3A8A",
    via: "#6366F1",
    to: "#A5B4FC",
    art: "grid",
  },
  {
    id: "no-talking",
    title: "No Talking",
    artist: "KZ Atlas",
    moodId: "gym",
    duration: 164,
    plays: "2.1M",
    genre: "Bass Workout",
    bpm: 140,
    from: "#14532D",
    via: "#22C55E",
    to: "#A3E635",
    art: "peaks",
  },
];

/* extra invented tracks so every mood playlist has a real list */
TRACKS.push(
  { id: "midnight-bus", title: "Midnight Bus", artist: "Lina Sol", moodId: "3am", duration: 201, plays: "1.9M", genre: "Dream Pop", bpm: 88, from: "#1E1B4B", via: "#6D28D9", to: "#38BDF8", art: "moon" },
  { id: "ceiling-stars", title: "Ceiling Stars", artist: "Nour Waves", moodId: "3am", duration: 172, plays: "1.4M", genre: "Lo-fi Raï", bpm: 79, from: "#312E81", via: "#4338CA", to: "#F472B6", art: "grid" },
  { id: "orange-juice", title: "Orange Juice", artist: "Salma Blue", moodId: "agadir", duration: 189, plays: "2.2M", genre: "Soul Funk", bpm: 102, from: "#F59E0B", via: "#FB923C", to: "#FDE68A", art: "sun" },
  { id: "beach-umbrella", title: "Beach Umbrella", artist: "Yassine Ray", moodId: "agadir", duration: 198, plays: "1.7M", genre: "Sunset Groove", bpm: 96, from: "#EA580C", via: "#F97316", to: "#38BDF8", art: "rings" },
  { id: "last-rep", title: "Last Rep", artist: "KZ Atlas", moodId: "gym", duration: 155, plays: "1.8M", genre: "Bass Workout", bpm: 145, from: "#052E16", via: "#16A34A", to: "#C6FF3D", art: "peaks" },
  { id: "iron-heart", title: "Iron Heart", artist: "Atlas Club", moodId: "gym", duration: 182, plays: "1.5M", genre: "Electro Chaabi", bpm: 132, from: "#14532D", via: "#1ED760", to: "#065F46", art: "sun" },
  { id: "harbor-lights", title: "Harbor Lights", artist: "Atlas Club", moodId: "bahr", duration: 215, plays: "2.0M", genre: "Indie Wave", bpm: 108, from: "#164E63", via: "#0891B2", to: "#A5F3FC", art: "waves" },
  { id: "sea-breeze", title: "Sea Breeze", artist: "Salma Blue", moodId: "bahr", duration: 168, plays: "1.3M", genre: "Coastal Soul", bpm: 94, from: "#0E7490", via: "#22D3EE", to: "#FEF3C7", art: "rings" },
);

/** Invented lyrics-style lines for invented tracks only. */
export const lyricsFor = (t: Track): string[] => [
  `We were chasing the light in “${t.title}”,`,
  "windows down and the city behind us,",
  "every heartbeat keeping the tempo,",
  "صوتك، مودك — and the road ahead of us.",
  "If the night asks where we're going,",
  "tell it: wherever the music is playing.",
];

export const moodById = (id: string): Mood =>
  MOODS.find((m) => m.id === id) ?? MOODS[0];

export const fmt = (s: number): string => {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};
