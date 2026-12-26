"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  Disc3,
  Flame,
  Heart,
  Home as HomeIcon,
  Library,
  ListMusic,
  Maximize2,
  Pause,
  Play,
  Repeat,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  TrendingUp,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import Image from "next/image";
import Cover from "@/components/Cover";
import { POPULAR_ARTISTS } from "@/lib/artists";
import { MOODS, TRACKS, fmt, lyricsFor, moodById, type Track } from "@/lib/data";

type NavId = "home" | "search" | "library" | "playlists" | "now" | "liked";

const NAV: { id: NavId; label: string; icon: typeof HomeIcon }[] = [
  { id: "home", label: "Home", icon: HomeIcon },
  { id: "search", label: "Search", icon: Search },
  { id: "library", label: "Your Library", icon: Library },
  { id: "playlists", label: "Playlists", icon: ListMusic },
  { id: "now", label: "Now Playing", icon: Disc3 },
  { id: "liked", label: "Liked Songs", icon: Heart },
];

function Equalizer({ playing }: { playing: boolean }) {
  return (
    <span className={`eq ${playing ? "playing" : ""}`} aria-hidden>
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

export default function Home() {
  const [track, setTrack] = useState<Track>(TRACKS[0]);
  const [moodId, setMoodId] = useState(TRACKS[0].moodId);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(42);
  const [volume, setVolume] = useState(72);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [liked, setLiked] = useState<Set<string>>(
    () => new Set(["neon-medina", "salt-static"]),
  );
  const [query, setQuery] = useState("");
  const [nav, setNav] = useState<NavId>("home");
  const [likedOnly, setLikedOnly] = useState(false);
  const [emphasis, setEmphasis] = useState<"featured" | "moods" | "trending" | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [screen, setScreen] = useState<"home" | "playlist">("home");
  const [nowOpen, setNowOpen] = useState(false);
  const [selectedArtist, setSelectedArtist] = useState<string | null>(null);

  const searchRef = useRef<HTMLInputElement>(null);
  const featuredRef = useRef<HTMLElement>(null);
  const moodsRef = useRef<HTMLElement>(null);
  const trendingRef = useRef<HTMLElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const emphasisTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mood = moodById(moodId);
  const pct = Math.min(100, (progress / track.duration) * 100);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const emphasize = useCallback(
    (section: "featured" | "moods" | "trending", el: HTMLElement | null) => {
      setEmphasis(section);
      el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      if (emphasisTimer.current) clearTimeout(emphasisTimer.current);
      emphasisTimer.current = setTimeout(() => setEmphasis(null), 1800);
    },
    [],
  );

  const playTrack = useCallback((t: Track) => {
    setTrack(t);
    setMoodId(t.moodId);
    setProgress(0);
    setPlaying(true);
  }, []);

  const step = useCallback(
    (dir: 1 | -1) => {
      const i = TRACKS.findIndex((t) => t.id === track.id);
      let next: Track;
      if (shuffle && dir === 1) {
        do {
          next = TRACKS[Math.floor(Math.random() * TRACKS.length)];
        } while (next.id === track.id);
      } else {
        next = TRACKS[(i + dir + TRACKS.length) % TRACKS.length];
      }
      playTrack(next);
    },
    [track.id, shuffle, playTrack],
  );

  /* simulated playback clock — no audio files */
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setProgress((p) => p + 0.5), 500);
    return () => clearInterval(id);
  }, [playing]);

  useEffect(() => {
    if (progress < track.duration) return;
    if (repeat) setProgress(0);
    else step(1);
  }, [progress, track.duration, repeat, step]);

  const toggleLike = useCallback((id: string) => {
    setLiked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const openPlaylist = useCallback((id: string) => {
    setMoodId(id);
    setScreen("playlist");
    setNav("playlists");
    const first = TRACKS.find((t) => t.moodId === id);
    if (first) {
      setTrack(first);
      setProgress(0);
      setPlaying(true);
    }
  }, []);
  const selectMood = openPlaylist;

  const onNav = (id: NavId) => {
    setNav(id);
    switch (id) {
      case "home":
        setScreen("home");
        setLikedOnly(false);
        setQuery("");
        break;
      case "search":
        setScreen("home");
        setTimeout(() => {
          searchRef.current?.focus();
          searchRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 60);
        break;
      case "library":
        setScreen("home");
        setTimeout(() => emphasize("moods", moodsRef.current), 60);
        break;
      case "playlists":
        openPlaylist(moodId);
        break;
      case "now":
        setNowOpen(true);
        break;
      case "liked":
        setScreen("home");
        setLikedOnly(true);
        setTimeout(() => emphasize("trending", trendingRef.current), 60);
        break;
    }
  };

  const visibleTracks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TRACKS.slice(0, 6).filter((t) => {
      if (likedOnly && !liked.has(t.id)) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        moodById(t.moodId).name.toLowerCase().includes(q)
      );
    });
  }, [query, likedOnly, liked]);

  const ringC = 2 * Math.PI * 47;

  const navButton = (item: (typeof NAV)[number], compact = false) => {
    const Icon = item.icon;
    const active = nav === item.id && (item.id !== "liked" || likedOnly);
    return (
      <button
        key={item.id}
        onClick={() => onNav(item.id)}
        aria-current={active ? "page" : undefined}
        className={
          compact
            ? `flex flex-col items-center gap-1 rounded-2xl px-2 py-2 text-xs font-semibold transition-all duration-200 ${
                active ? "bg-[#121212] text-white" : "text-neutral-500 hover:text-[#121212]"
              }`
            : `flex w-full items-center gap-3 rounded-2xl px-4 py-2 text-[15px] whitespace-nowrap xl:py-2.5 font-semibold transition-all duration-200 ${
                active
                  ? "bg-[#121212] text-white shadow-[0_12px_24px_-12px_rgba(18,18,18,0.55)]"
                  : "text-neutral-500 hover:bg-neutral-100 hover:text-[#121212]"
              }`
        }
      >
        <Icon size={compact ? 20 : 21} strokeWidth={2.2} />
        {compact ? ({ home: "Home", search: "Search", library: "Library", playlists: "Playlists", now: "Playing", liked: "Liked" } as const)[item.id] : item.label}
        {!compact && item.id === "liked" && (
          <span
            className={`ml-auto rounded-full px-2 py-0.5 text-xs font-bold ${
              active ? "bg-[#1ED760] text-[#121212]" : "bg-neutral-100 text-neutral-500"
            }`}
          >
            {liked.size}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[1600px] flex-col gap-3 p-3 sm:gap-4 sm:p-4">
      <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[212px_minmax(0,1fr)] xl:grid-cols-[236px_minmax(0,1fr)]">
        {/* ---------------- sidebar ---------------- */}
        <aside className="rise sticky top-4 hidden h-[calc(100dvh-8.75rem)] min-h-0 flex-col self-start overflow-y-auto rounded-[28px] bg-white p-5 shadow-[0_20px_50px_-24px_rgba(18,18,18,0.18)] lg:flex">
          <div className="flex items-center gap-3 px-1">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#1ED760] text-[#121212] shadow-[0_10px_20px_-8px_rgba(30,215,96,0.8)]">
              <Disc3 size={24} strokeWidth={2.4} />
            </span>
            <span className="leading-tight">
              <span className="block text-[17px] font-extrabold tracking-tight">MARWAN</span>
              <span className="block text-xs font-semibold tracking-[0.06em] whitespace-nowrap text-neutral-500 uppercase">
                Concept player
              </span>
            </span>
          </div>

          <nav className="mt-5 flex flex-col gap-1 xl:mt-8" aria-label="Main">
            {NAV.map((item) => navButton(item))}
          </nav>

          <p className="mt-4 px-4 text-xs font-bold tracking-[0.16em] text-neutral-500 uppercase xl:mt-8">
            Your moods
          </p>
          <div className="mt-2 flex flex-col gap-1">
            {MOODS.map((m) => (
              <button
                key={m.id}
                onClick={() => selectMood(m.id)}
                className={`flex items-center gap-3 rounded-2xl px-4 py-1.5 text-left text-sm whitespace-nowrap xl:py-2 font-semibold transition-all duration-200 hover:bg-neutral-100 ${
                  moodId === m.id ? "text-[#121212]" : "text-neutral-500"
                }`}
              >
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ background: `linear-gradient(135deg, ${m.from}, ${m.to})` }}
                />
                <span className={m.arabic ? "font-arabic text-[15px]" : ""}>{m.name}</span>
                {moodId === m.id && <span className="ml-auto h-2 w-2 rounded-full bg-[#1ED760]" />}
              </button>
            ))}
          </div>

          <div className="mt-auto border-t border-neutral-100 px-1 pt-4">
            <p className="text-sm font-extrabold">Concept by MARWAN</p>
            <p className="mt-1 text-xs leading-relaxed font-medium text-neutral-500">
              Unofficial concept, not affiliated with Spotify
            </p>
          </div>
        </aside>

        {/* ---------------- main ---------------- */}
        <main className="flex min-w-0 flex-col gap-3 sm:gap-4 lg:min-h-0">
          {/* top bar */}
          <header className="rise flex flex-wrap items-center gap-x-4 gap-y-3" style={{ animationDelay: "40ms" }}>
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#1ED760] text-[#121212] lg:hidden">
              <Disc3 size={22} strokeWidth={2.4} />
            </span>
            <div className="leading-tight">
              <p className="text-xs font-semibold text-neutral-500">Good morning, Marwan</p>
              <h2 className="text-lg font-extrabold tracking-tight sm:text-xl">
                Ready to press play?
              </h2>
            </div>

            <label className="order-3 flex w-full min-w-0 items-center gap-2.5 rounded-full bg-white py-3 pr-5 pl-4 shadow-[0_14px_34px_-18px_rgba(18,18,18,0.22)] transition-shadow focus-within:shadow-[0_0_0_3px_rgba(30,215,96,0.45)] sm:order-none sm:ml-auto sm:w-auto sm:min-w-[240px] sm:flex-1 sm:max-w-sm">
              <Search size={19} className="shrink-0 text-neutral-500" />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => { setQuery(e.target.value); setScreen("home"); }}
                placeholder="Search songs, artists, moods…"
                className="w-full min-w-0 bg-transparent text-sm font-medium outline-none placeholder:text-neutral-500"
                aria-label="Search songs, artists, moods"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="shrink-0 text-xs font-bold text-neutral-500 hover:text-[#121212]"
                >
                  Clear
                </button>
              )}
            </label>

            <span className="font-arabic hidden items-center rounded-full bg-[#121212] px-4 py-2.5 text-sm font-semibold text-white md:inline-flex">
              صوتك، مودك
            </span>
            <button
              onClick={() => showToast("No new notifications — just good music.")}
              aria-label="Notifications"
              className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-neutral-600 shadow-[0_14px_34px_-18px_rgba(18,18,18,0.25)] transition-transform duration-200 hover:scale-105"
            >
              <Bell size={19} />
              <span className="absolute top-2.5 right-3 h-2 w-2 rounded-full bg-[#1ED760]" />
            </button>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#1ED760] to-[#0E7490] text-base font-extrabold text-white shadow-[0_14px_34px_-14px_rgba(30,215,96,0.8)]">
              M
            </span>
          </header>

          {screen === "home" ? (
          <>
          {/* featured + trending */}
          <div className="grid min-h-0 flex-1 gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1fr)_308px] xl:grid-cols-[minmax(0,1fr)_340px]">
            {/* featured */}
            <section
              ref={featuredRef}
              aria-label="Featured track"
              className={`rise relative overflow-hidden rounded-[28px] p-5 lg:min-h-[430px] xl:min-h-[500px] shadow-[0_24px_55px_-26px_rgba(18,18,18,0.25)] transition-shadow duration-300 sm:p-7 xl:p-8 ${
                emphasis === "featured" ? "ring-4 ring-[#1ED760]/70" : ""
              }`}
              style={{
                background: `linear-gradient(118deg, #FFFFFF 46%, ${mood.tint} 100%)`,
                animationDelay: "90ms",
              }}
            >
              <div
                aria-hidden
                className="absolute top-5 right-5 h-36 w-36 rounded-full border-[20px] opacity-20 transition-colors duration-500 xl:h-48 xl:w-48 xl:border-[26px]"
                style={{ borderColor: mood.accent }}
              />
              <div className="relative flex h-full flex-col items-center justify-center gap-5 sm:flex-row sm:gap-4 xl:gap-8">
                <div className="w-full min-w-0 flex-1 text-center sm:text-left">
                  <span className="inline-flex max-w-full items-center gap-2 rounded-full bg-[#121212] px-3.5 py-1.5 text-[11px] font-bold tracking-[0.08em] whitespace-nowrap text-white uppercase">
                    <Sparkles size={13} className="text-[#1ED760]" />
                    Featured · {mood.name}
                  </span>
                  <h1 className="mt-4 text-[38px] leading-[0.98] font-extrabold tracking-tight text-balance xl:text-[60px]">
                    {track.title}
                  </h1>
                  <p className="mt-2 text-lg font-bold text-neutral-500 xl:text-xl">
                    {track.artist}
                  </p>
                  <p className="mx-auto mt-3 max-w-[340px] text-sm leading-relaxed font-medium text-neutral-500 sm:mx-0">
                    {mood.tagline.replace(/\.+$/, "")}. The sound of your day, one tap away.
                  </p>
                  <div className="mt-5 flex flex-nowrap justify-center gap-1.5 sm:justify-start sm:gap-2">
                    {[track.genre, `${track.bpm} BPM`, `${track.plays} plays`].map((chip) => (
                      <span
                        key={chip}
                        className="rounded-full bg-white/80 px-2.5 py-1.5 text-xs font-bold whitespace-nowrap text-neutral-600 shadow-[0_6px_16px_-8px_rgba(18,18,18,0.25)] sm:px-3"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                  <div className="mt-6 flex items-center justify-center gap-3 sm:justify-start">
                    <button
                      onClick={() => setPlaying((p) => !p)}
                      className="inline-flex items-center gap-2.5 rounded-full bg-[#1ED760] px-7 py-3.5 text-[15px] font-extrabold text-[#121212] shadow-[0_16px_30px_-12px_rgba(30,215,96,0.9)] transition-transform duration-200 hover:scale-[1.04] active:scale-95"
                    >
                      {playing ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}
                      {playing ? "Pause" : "Play now"}
                    </button>
                    <button
                      onClick={() => toggleLike(track.id)}
                      aria-label={liked.has(track.id) ? "Unlike featured track" : "Like featured track"}
                      className={`grid h-12 w-12 place-items-center rounded-full bg-white shadow-[0_12px_26px_-14px_rgba(18,18,18,0.35)] transition-transform duration-200 hover:scale-105 active:scale-95 ${
                        liked.has(track.id) ? "text-[#1ED760]" : "text-neutral-500"
                      }`}
                    >
                      <Heart size={20} fill={liked.has(track.id) ? "currentColor" : "none"} />
                    </button>
                  </div>
                </div>

                {/* vinyl */}
                <div className="relative aspect-square w-[216px] shrink-0 sm:w-[252px] lg:w-[252px] xl:w-[340px]">
                  <Cover
                    track={track}
                    rounded="rounded-[26px]"
                    className="absolute top-1/2 left-0 w-[64%] -translate-y-1/2 -rotate-[7deg] shadow-[0_26px_44px_-18px_rgba(18,18,18,0.45)] transition-all duration-500"
                  />
                  <div className="absolute top-1/2 right-0 aspect-square w-[82%] -translate-y-1/2">
                    <svg viewBox="0 0 100 100" className="absolute -inset-2.5 h-[calc(100%+20px)] w-[calc(100%+20px)] -rotate-90">
                      <circle cx="50" cy="50" r="47" fill="none" stroke="#E2E5EA" strokeWidth="2.6" />
                      <circle
                        cx="50"
                        cy="50"
                        r="47"
                        fill="none"
                        stroke="#1ED760"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeDasharray={ringC}
                        strokeDashoffset={ringC * (1 - pct / 100)}
                        className="transition-[stroke-dashoffset] duration-500 ease-linear"
                      />
                    </svg>
                    <div className={`vinyl ${playing ? "playing" : ""} absolute inset-0 rounded-full`}>
                      <span
                        className="absolute top-1/2 left-1/2 aspect-square w-[40%] -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500"
                        style={{
                          background: `linear-gradient(135deg, ${track.from}, ${track.via} 55%, ${track.to})`,
                        }}
                      />
                      <span className="absolute top-[13%] left-1/2 h-[7%] w-[7%] -translate-x-1/2 rounded-full bg-white/85" />
                    </div>
                    <button
                      onClick={() => setPlaying((p) => !p)}
                      aria-label={playing ? "Pause" : "Play"}
                      className="absolute top-1/2 left-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#121212] shadow-[0_16px_34px_-10px_rgba(18,18,18,0.55)] transition-transform duration-200 hover:scale-105 active:scale-95 xl:h-[72px] xl:w-[72px]"
                    >
                      {playing ? (
                        <Pause size={26} fill="currentColor" />
                      ) : (
                        <Play size={26} fill="currentColor" className="translate-x-[2px]" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* trending */}
            <section
              ref={trendingRef}
              aria-label="Trending now"
              className={`rise flex min-h-0 flex-col rounded-[28px] bg-white p-5 shadow-[0_24px_55px_-26px_rgba(18,18,18,0.22)] transition-shadow duration-300 ${
                emphasis === "trending" ? "ring-4 ring-[#1ED760]/70" : ""
              }`}
              style={{ animationDelay: "140ms" }}
            >
              <div className="flex items-center justify-between px-1">
                <h3 className="flex items-center gap-2 text-[17px] font-extrabold tracking-tight">
                  <TrendingUp size={19} className="text-[#17B34E]" />
                  {likedOnly ? "Liked songs" : "Trending now"}
                </h3>
                <button
                  onClick={() => {
                    setLikedOnly(false);
                    setQuery("");
                    showToast("Showing all trending tracks.");
                  }}
                  className="flex items-center gap-0.5 text-xs font-bold text-neutral-500 transition-colors hover:text-[#121212]"
                >
                  See all <ChevronRight size={14} />
                </button>
              </div>

              <div className="no-scrollbar mt-3 flex min-h-0 flex-col gap-1 overflow-y-auto">
                {visibleTracks.length === 0 && (
                  <p className="px-2 py-8 text-center text-sm font-medium text-neutral-500">
                    {likedOnly
                      ? "No liked songs match. Tap a heart to add one."
                      : `Nothing found for “${query}”.`}
                  </p>
                )}
                {visibleTracks.map((t, i) => {
                  const isCurrent = t.id === track.id;
                  const inMood = t.moodId === moodId;
                  return (
                    <div
                      key={t.id}
                      onClick={() => playTrack(t)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === "Enter" && playTrack(t)}
                      aria-label={`Play ${t.title} by ${t.artist}`}
                      className={`group flex cursor-pointer items-center gap-2.5 rounded-2xl px-2.5 py-2 transition-all duration-200 ${
                        isCurrent
                          ? "bg-[#E9FBF0]"
                          : inMood
                            ? "bg-neutral-50 hover:bg-neutral-100"
                            : "hover:bg-neutral-50"
                      }`}
                    >
                      <span
                        className={`w-4 text-center text-[13px] font-extrabold ${
                          isCurrent ? "text-[#17B34E]" : "text-neutral-500"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <Cover track={t} rounded="rounded-xl" className="w-10 shadow xl:w-11-[0_8px_16px_-8px_rgba(18,18,18,0.4)]" />
                      <span className="min-w-0 flex-1 leading-tight">
                        <span
                          className={`block truncate text-sm font-bold ${
                            isCurrent ? "text-[#0E7A38]" : ""
                          }`}
                        >
                          {t.title}
                        </span>
                        <span className="block truncate text-xs font-medium text-neutral-500">
                          {t.artist}
                        </span>
                      </span>
                      {isCurrent ? (
                        <Equalizer playing={playing} />
                      ) : (
                        <span className="text-xs font-semibold text-neutral-500 tabular-nums">
                          {fmt(t.duration)}
                        </span>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLike(t.id);
                        }}
                        aria-label={liked.has(t.id) ? `Unlike ${t.title}` : `Like ${t.title}`}
                        className={`shrink-0 rounded-full p-1.5 transition-all duration-200 hover:scale-110 ${
                          liked.has(t.id)
                            ? "text-[#1ED760]"
                            : "text-neutral-300 hover:text-neutral-500 lg:opacity-0 lg:group-hover:opacity-100"
                        }`}
                      >
                        <Heart size={16} fill={liked.has(t.id) ? "currentColor" : "none"} />
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="mt-auto hidden items-center gap-2.5 rounded-2xl bg-[#121212] px-4 py-3 text-white xl:flex">
                <Flame size={18} className="shrink-0 text-[#1ED760]" />
                <p className="text-xs leading-snug font-semibold">
                  {mood.name} is heating up — {mood.tracks} tracks in this mood.
                </p>
              </div>
            </section>
          </div>

          {/* mood cards */}
          <section
            ref={moodsRef}
            aria-label="Mood playlists"
            className={`rise rounded-[28px] transition-shadow duration-300 ${
              emphasis === "moods" ? "ring-4 ring-[#1ED760]/70" : ""
            }`}
            style={{ animationDelay: "190ms" }}
          >
            <div className="mb-3 flex items-end justify-between px-1">
              <div>
                <h3 className="text-[19px] font-extrabold tracking-tight">Every mood has a tape</h3>
                <p className="text-xs font-medium text-neutral-500">
                  Pick a mood — the featured track follows.
                </p>
              </div>
              <span className="font-arabic hidden text-sm font-semibold text-neutral-500 sm:block">
                اختار المود ديالك
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {MOODS.map((m) => {
                const selected = moodId === m.id;
                const moodTrack = TRACKS.find((t) => t.moodId === m.id) ?? TRACKS[0];
                return (
                  <button
                    key={m.id}
                    onClick={() => selectMood(m.id)}
                    aria-pressed={selected}
                    className={`group rounded-[24px] bg-white p-3 text-left shadow-[0_20px_44px_-24px_rgba(18,18,18,0.25)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_28px_50px_-24px_rgba(18,18,18,0.32)] ${
                      selected ? "ring-[3px] ring-[#1ED760]" : ""
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="relative shrink-0">
                        <Cover track={moodTrack} rounded="rounded-[16px]" className="w-16 sm:w-[72px] lg:w-12 xl:w-20" />
                        <span
                          className={`absolute -right-1.5 -bottom-1.5 grid h-8 w-8 place-items-center rounded-full bg-[#1ED760] text-[#121212] shadow-[0_10px_18px_-6px_rgba(30,215,96,0.9)] transition-all duration-300 ${
                            selected
                              ? "scale-100 opacity-100"
                              : "translate-y-1 scale-90 opacity-0 group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100"
                          }`}
                        >
                          {selected && playing ? (
                            <Pause size={14} fill="currentColor" />
                          ) : (
                            <Play size={14} fill="currentColor" className="translate-x-[1px]" />
                          )}
                        </span>
                      </span>
                      <span className="min-w-0">
                        <span
                          className={`block text-[15px] leading-tight font-extrabold tracking-tight lg:text-sm xl:text-[15px] ${
                            m.arabic ? "font-arabic text-base" : ""
                          }`}
                        >
                          {m.name}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-xs leading-snug font-medium text-neutral-500">
                          {m.tagline}
                        </span>
                        <span className="mt-1 block text-xs font-bold tracking-wide text-neutral-500 uppercase">
                          {m.tracks} tracks
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
          {/* popular artists — real people, names only */}
          <section aria-label="Popular artists" className="rise rounded-[28px] bg-white p-5 shadow-[0_24px_55px_-26px_rgba(18,18,18,0.22)] sm:p-6" style={{ animationDelay: "220ms" }}>
            <div className="mb-4 flex items-end justify-between px-1">
              <div>
                <h3 className="text-[19px] font-extrabold tracking-tight">Popular artists</h3>
                <p className="text-xs font-medium text-neutral-500">The voices everyone is playing right now.</p>
              </div>
              <span className="font-arabic hidden text-sm font-semibold text-neutral-500 sm:block">فنانون رائجون</span>
            </div>
            <div className="no-scrollbar -mx-1 flex gap-4 overflow-x-auto px-1 pb-1 sm:grid sm:grid-cols-5 sm:overflow-visible">
              {POPULAR_ARTISTS.map((a) => (
                <button
                  key={a.src}
                  onClick={() => { setSelectedArtist(a.name); showToast(`${a.name} — artist page coming soon.`); }}
                  aria-pressed={selectedArtist === a.name}
                  className="group w-[104px] shrink-0 text-center sm:w-auto"
                >
                  <span className={`relative mx-auto block aspect-square w-[104px] overflow-hidden rounded-full shadow-[0_18px_34px_-16px_rgba(18,18,18,0.45)] transition-shadow duration-300 sm:w-full sm:max-w-[132px] ${selectedArtist === a.name ? "ring-4 ring-[#1ED760]" : ""}`}>
                    <Image
                      src={a.src}
                      alt={a.name}
                      width={320}
                      height={320}
                      sizes="(max-width: 640px) 104px, 132px"
                      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-110 group-focus-visible:scale-110"
                    />
                    <span className="absolute right-1.5 bottom-1.5 grid h-9 w-9 translate-y-1 place-items-center rounded-full bg-[#1ED760] text-[#121212] opacity-0 shadow-[0_10px_18px_-6px_rgba(30,215,96,0.9)] transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                      <Play size={15} fill="currentColor" className="translate-x-[1px]" />
                    </span>
                  </span>
                  <span className="mt-2.5 block truncate text-sm font-bold">{a.name}</span>
                </button>
              ))}
            </div>
          </section>
        </>
        ) : (
          /* ---------------- PLAYLIST screen ---------------- */
          <section aria-label={`${mood.name} playlist`} className="rise overflow-hidden rounded-[28px] bg-white shadow-[0_24px_55px_-26px_rgba(18,18,18,0.25)]">
            <div className="relative p-5 sm:p-7 xl:p-8" style={{ background: `linear-gradient(120deg, ${mood.from}, ${mood.via} 58%, ${mood.to})` }}>
              <button
                onClick={() => { setScreen("home"); setNav("home"); }}
                className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-extrabold text-[#121212] shadow transition-transform duration-200 hover:scale-[1.03] active:scale-95"
              >
                <ArrowLeft size={16} /> Back home
              </button>
              <div className="mt-6 flex flex-col items-start gap-5 sm:flex-row sm:items-end">
                <Cover track={TRACKS.find((t) => t.moodId === mood.id) ?? TRACKS[0]} rounded="rounded-[24px]" className="w-28 shadow-[0_30px_50px_-20px_rgba(0,0,0,0.55)] sm:w-44 xl:w-52" />
                <div className="min-w-0 text-white">
                  <p className="text-xs font-bold tracking-[0.14em] uppercase opacity-90">Mood playlist</p>
                  <h1 className={`mt-2 text-4xl leading-[1.02] font-extrabold tracking-tight text-balance sm:text-5xl xl:text-6xl ${mood.arabic ? "font-arabic" : ""}`}>{mood.name}</h1>
                  <p className="mt-3 max-w-md text-sm leading-relaxed font-semibold text-white/90">
                    {mood.tagline.replace(/\.+$/, "")}. The sound of your day, one tap away.
                  </p>
                  <p className="mt-2 text-xs font-bold text-white/85">
                    Concept by MARWAN · {TRACKS.filter((t) => t.moodId === mood.id).length} songs in this concept cut
                  </p>
                </div>
              </div>
            </div>
            <div className="p-5 sm:p-7">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    const first = TRACKS.find((t) => t.moodId === mood.id);
                    if (track.moodId === mood.id) setPlaying((p) => !p);
                    else if (first) playTrack(first);
                  }}
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#1ED760] px-7 py-3.5 text-[15px] font-extrabold text-[#121212] shadow-[0_16px_30px_-12px_rgba(30,215,96,0.9)] transition-transform duration-200 hover:scale-[1.04] active:scale-95"
                >
                  {playing && track.moodId === mood.id ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}
                  {playing && track.moodId === mood.id ? "Pause" : "Play playlist"}
                </button>
                <button
                  onClick={() => { setShuffle((v) => !v); showToast(shuffle ? "Shuffle off." : "Shuffle on."); }}
                  aria-pressed={shuffle}
                  className={`grid h-12 w-12 place-items-center rounded-full shadow-[0_12px_26px_-14px_rgba(18,18,18,0.35)] transition-transform duration-200 hover:scale-105 ${shuffle ? "bg-[#121212] text-[#1ED760]" : "bg-white text-neutral-500"}`}
                  aria-label="Shuffle playlist"
                >
                  <Shuffle size={19} />
                </button>
              </div>
              <div className="mt-5 flex flex-col">
                {TRACKS.filter((t) => t.moodId === mood.id).map((t, i) => {
                  const isCurrent = t.id === track.id;
                  return (
                    <div
                      key={t.id}
                      onClick={() => playTrack(t)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === "Enter" && playTrack(t)}
                      aria-label={`Play ${t.title} by ${t.artist}`}
                      className={`group flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors duration-200 sm:gap-4 ${isCurrent ? "bg-[#E9FBF0]" : "hover:bg-neutral-50"}`}
                    >
                      <span className={`w-5 text-center text-sm font-extrabold ${isCurrent ? "text-[#17B34E]" : "text-neutral-500"}`}>{i + 1}</span>
                      <Cover track={t} rounded="rounded-xl" className="w-12" />
                      <span className="min-w-0 flex-1 leading-tight">
                        <span className={`block truncate text-[15px] font-bold ${isCurrent ? "text-[#0E7A38]" : ""}`}>{t.title}</span>
                        <span className="block truncate text-xs font-medium text-neutral-500">{t.artist}</span>
                      </span>
                      <span className="hidden text-xs font-semibold text-neutral-500 md:block">{t.genre}</span>
                      <span className="hidden text-xs font-semibold text-neutral-500 tabular-nums sm:block">{t.plays} plays</span>
                      {isCurrent ? <Equalizer playing={playing} /> : <span className="text-xs font-semibold text-neutral-500 tabular-nums">{fmt(t.duration)}</span>}
                      <button
                        onClick={(e) => { e.stopPropagation(); toggleLike(t.id); }}
                        aria-label={liked.has(t.id) ? `Unlike ${t.title}` : `Like ${t.title}`}
                        className={`shrink-0 rounded-full p-1.5 transition-all duration-200 hover:scale-110 ${liked.has(t.id) ? "text-[#1ED760]" : "text-neutral-400 hover:text-neutral-600"}`}
                      >
                        <Heart size={17} fill={liked.has(t.id) ? "currentColor" : "none"} />
                      </button>
                    </div>
                  );
                })}
              </div>
              <p className="mt-5 px-3 text-xs font-medium text-neutral-500">
                All tracks and artists in this playlist are invented for the concept.
              </p>
            </div>
          </section>
        )}
        </main>
      </div>

      {/* ---------------- bottom: mobile nav + player ---------------- */}
      <div className="sticky bottom-3 z-40 flex flex-col gap-2 sm:bottom-4">
        <nav
          aria-label="Main mobile"
          className="grid grid-cols-6 gap-1 rounded-[24px] bg-white/95 p-1.5 shadow-[0_20px_44px_-20px_rgba(18,18,18,0.35)] lg:hidden"
        >
          {NAV.map((item) => navButton(item, true))}
        </nav>

        <footer
          aria-label="Player"
          className="rise rounded-[26px] bg-[#111111] px-4 py-3 text-white shadow-[0_28px_55px_-22px_rgba(18,18,18,0.65)] sm:px-5"
          style={{ animationDelay: "240ms" }}
        >
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="flex min-w-0 flex-1 items-center gap-3 lg:w-[270px] lg:flex-none">
              <button onClick={() => setNowOpen(true)} aria-label="Open now playing" className="flex min-w-0 items-center gap-3 text-left transition-transform duration-200 hover:scale-[1.02]">
                <Cover track={track} rounded="rounded-xl" className="w-12 shrink-0" />
                <span className="min-w-0 leading-tight">
                  <span className="block truncate text-sm font-bold">{track.title}</span>
                  <span className="block truncate text-xs font-medium text-neutral-300">{track.artist}</span>
                </span>
              </button>
              <button
                onClick={() => toggleLike(track.id)}
                aria-label={liked.has(track.id) ? "Unlike current track" : "Like current track"}
                className={`shrink-0 transition-all duration-200 hover:scale-110 ${
                  liked.has(track.id) ? "text-[#1ED760]" : "text-neutral-500 hover:text-white"
                }`}
              >
                <Heart size={19} fill={liked.has(track.id) ? "currentColor" : "none"} />
              </button>
              <span className="hidden xl:block">
                <Equalizer playing={playing} />
              </span>
              <button onClick={() => setNowOpen(true)} aria-label="Expand now playing" className="hidden shrink-0 text-neutral-400 transition-colors hover:text-white md:block">
                <Maximize2 size={17} />
              </button>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 lg:flex-1 lg:justify-center">
              <button
                onClick={() => setShuffle((v) => !v)}
                aria-label="Shuffle"
                aria-pressed={shuffle}
                className={`relative hidden rounded-full p-2 transition-colors sm:block ${
                  shuffle ? "text-[#1ED760]" : "text-neutral-500 hover:text-white"
                }`}
              >
                <Shuffle size={18} />
                {shuffle && <span className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#1ED760]" />}
              </button>
              <button
                onClick={() => step(-1)}
                aria-label="Previous track"
                className="rounded-full p-2 text-neutral-300 transition-all duration-200 hover:scale-110 hover:text-white active:scale-95"
              >
                <SkipBack size={22} fill="currentColor" />
              </button>
              <button
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pause" : "Play"}
                className="grid h-12 w-12 place-items-center rounded-full bg-[#1ED760] text-[#121212] shadow-[0_14px_28px_-10px_rgba(30,215,96,0.9)] transition-transform duration-200 hover:scale-105 active:scale-95"
              >
                {playing ? (
                  <Pause size={22} fill="currentColor" />
                ) : (
                  <Play size={22} fill="currentColor" className="translate-x-[2px]" />
                )}
              </button>
              <button
                onClick={() => step(1)}
                aria-label="Next track"
                className="rounded-full p-2 text-neutral-300 transition-all duration-200 hover:scale-110 hover:text-white active:scale-95"
              >
                <SkipForward size={22} fill="currentColor" />
              </button>
              <button
                onClick={() => setRepeat((v) => !v)}
                aria-label="Repeat"
                aria-pressed={repeat}
                className={`relative hidden rounded-full p-2 transition-colors sm:block ${
                  repeat ? "text-[#1ED760]" : "text-neutral-500 hover:text-white"
                }`}
              >
                <Repeat size={18} />
                {repeat && <span className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#1ED760]" />}
              </button>
            </div>

            <div className="hidden w-[190px] items-center justify-end gap-2.5 md:flex">
              <button
                onClick={() => setMuted((v) => !v)}
                aria-label={muted ? "Unmute" : "Mute"}
                className="shrink-0 text-neutral-500 transition-colors hover:text-white"
              >
                {muted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  setVolume(Number(e.target.value));
                  setMuted(false);
                }}
                aria-label="Volume"
                className="vol w-24"
                style={{
                  background: `linear-gradient(90deg, #1ED760 ${muted ? 0 : volume}%, #3F3F46 ${muted ? 0 : volume}%)`,
                }}
              />
              <span className="w-8 text-right text-xs font-bold text-neutral-300 tabular-nums">
                {muted ? 0 : volume}%
              </span>
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-3">
            <span className="w-9 text-right text-xs font-bold text-neutral-300 tabular-nums">
              {fmt(progress)}
            </span>
            <input
              type="range"
              min={0}
              max={track.duration}
              step={0.5}
              value={Math.min(progress, track.duration)}
              onChange={(e) => setProgress(Number(e.target.value))}
              aria-label="Seek"
              className="seek min-w-0 flex-1"
              style={{
                background: `linear-gradient(90deg, #1ED760 ${pct}%, #3F3F46 ${pct}%)`,
              }}
            />
            <span className="w-9 text-xs font-bold text-neutral-300 tabular-nums">
              {fmt(track.duration)}
            </span>
            <span className="flex items-center gap-1.5 md:hidden">
              <button
                onClick={() => setMuted((v) => !v)}
                aria-label={muted ? "Unmute" : "Mute"}
                className="text-neutral-500"
              >
                {muted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  setVolume(Number(e.target.value));
                  setMuted(false);
                }}
                aria-label="Volume"
                className="vol w-16"
                style={{
                  background: `linear-gradient(90deg, #1ED760 ${muted ? 0 : volume}%, #3F3F46 ${muted ? 0 : volume}%)`,
                }}
              />
            </span>
          </div>
        </footer>
      </div>

      {/* mobile credit */}
      <p className="px-2 pb-1 text-center text-xs font-medium text-neutral-500 lg:hidden">
        Concept by MARWAN · Unofficial concept, not affiliated with Spotify
      </p>

      {/* ---------------- NOW PLAYING full-screen ---------------- */}
      {nowOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Now playing ${track.title}`}
          className="fixed inset-0 z-[60] overflow-y-auto"
          style={{ background: `linear-gradient(150deg, #FFFFFF 30%, ${mood.tint} 100%)` }}
        >
          <div className="mx-auto flex min-h-full w-full max-w-[1200px] flex-col p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <button
                onClick={() => setNowOpen(false)}
                className="inline-flex items-center gap-2 rounded-full bg-[#121212] px-4 py-2.5 text-sm font-extrabold text-white shadow transition-transform duration-200 hover:scale-[1.03] active:scale-95"
              >
                <X size={16} /> Close
              </button>
              <span className="hidden text-xs font-bold tracking-[0.14em] whitespace-nowrap text-neutral-500 uppercase sm:block">
                Now playing · {mood.name}
              </span>
              <span className="font-arabic inline-flex items-center rounded-full bg-[#121212] px-4 py-2.5 text-base font-semibold whitespace-nowrap text-white">
                صوتك، مودك
              </span>
            </div>

            <div className="grid flex-1 items-center gap-8 py-8 lg:grid-cols-2 lg:gap-12">
              <div className="relative mx-auto aspect-square w-[min(78vw,340px)] sm:w-[420px] lg:w-[min(38vw,500px)]">
                <Cover track={track} rounded="rounded-[32px]" className="absolute top-1/2 left-0 w-[62%] -translate-y-1/2 -rotate-[7deg] shadow-[0_34px_60px_-22px_rgba(18,18,18,0.5)]" />
                <div className="absolute top-1/2 right-0 aspect-square w-[84%] -translate-y-1/2">
                  <svg viewBox="0 0 100 100" className="absolute -inset-3 h-[calc(100%+24px)] w-[calc(100%+24px)] -rotate-90">
                    <circle cx="50" cy="50" r="47" fill="none" stroke="#E2E5EA" strokeWidth="2.4" />
                    <circle cx="50" cy="50" r="47" fill="none" stroke="#1ED760" strokeWidth="2.4" strokeLinecap="round" strokeDasharray={ringC} strokeDashoffset={ringC * (1 - pct / 100)} className="transition-[stroke-dashoffset] duration-500 ease-linear" />
                  </svg>
                  <div className={`vinyl ${playing ? "playing" : ""} absolute inset-0 rounded-full`}>
                    <span className="absolute top-1/2 left-1/2 aspect-square w-[40%] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: `linear-gradient(135deg, ${track.from}, ${track.via} 55%, ${track.to})` }} />
                    <span className="absolute top-[13%] left-1/2 h-[7%] w-[7%] -translate-x-1/2 rounded-full bg-white/85" />
                  </div>
                  <button
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? "Pause" : "Play"}
                    className="absolute top-1/2 left-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#121212] shadow-[0_18px_38px_-12px_rgba(18,18,18,0.55)] transition-transform duration-200 hover:scale-105 active:scale-95"
                  >
                    {playing ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="translate-x-[3px]" />}
                  </button>
                </div>
              </div>

              <div className="min-w-0 text-center lg:text-left">
                <h2 className="text-4xl leading-[1.02] font-extrabold tracking-tight text-balance sm:text-5xl xl:text-6xl">{track.title}</h2>
                <p className="mt-2 text-xl font-bold text-neutral-500">{track.artist}</p>
                <div className="mt-7 space-y-2.5" aria-label="Lyrics">
                  {lyricsFor(track).map((line, i) => {
                    const active = Math.floor(pct / (100 / 6)) === i;
                    return (
                      <p key={i} className={`text-lg leading-snug font-bold transition-all duration-300 sm:text-[22px] ${line.includes("صوتك") ? "font-arabic" : ""} ${active && playing ? "text-[#0E7A38]" : "text-neutral-500"}`}>
                        {line}
                      </p>
                    );
                  })}
                </div>
                <p className="font-arabic mt-8 text-3xl font-bold sm:text-4xl">صوتك، مودك</p>
                <p className="mt-2 text-xs font-medium text-neutral-500">
                  Simulated playback · invented track and lyrics · Concept by MARWAN
                </p>
              </div>
            </div>

            <div className="rounded-[26px] bg-[#111111] px-4 py-4 text-white shadow-[0_28px_55px_-22px_rgba(18,18,18,0.65)] sm:px-6">
              <div className="flex items-center gap-3">
                <span className="w-10 text-right text-xs font-bold text-neutral-300 tabular-nums">{fmt(progress)}</span>
                <input type="range" min={0} max={track.duration} step={0.5} value={Math.min(progress, track.duration)} onChange={(e) => setProgress(Number(e.target.value))} aria-label="Seek" className="seek min-w-0 flex-1" style={{ background: `linear-gradient(90deg, #1ED760 ${pct}%, #3F3F46 ${pct}%)` }} />
                <span className="w-10 text-xs font-bold text-neutral-300 tabular-nums">{fmt(track.duration)}</span>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                <button onClick={() => setShuffle((v) => !v)} aria-label="Shuffle" aria-pressed={shuffle} className={`rounded-full p-2.5 transition-colors ${shuffle ? "text-[#1ED760]" : "text-neutral-400 hover:text-white"}`}><Shuffle size={20} /></button>
                <button onClick={() => step(-1)} aria-label="Previous track" className="rounded-full p-2.5 text-neutral-200 transition-all duration-200 hover:scale-110 hover:text-white active:scale-95"><SkipBack size={28} fill="currentColor" /></button>
                <button onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause" : "Play"} className="grid h-16 w-16 place-items-center rounded-full bg-[#1ED760] text-[#121212] shadow-[0_16px_32px_-10px_rgba(30,215,96,0.9)] transition-transform duration-200 hover:scale-105 active:scale-95">
                  {playing ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="translate-x-[2px]" />}
                </button>
                <button onClick={() => step(1)} aria-label="Next track" className="rounded-full p-2.5 text-neutral-200 transition-all duration-200 hover:scale-110 hover:text-white active:scale-95"><SkipForward size={28} fill="currentColor" /></button>
                <button onClick={() => setRepeat((v) => !v)} aria-label="Repeat" aria-pressed={repeat} className={`rounded-full p-2.5 transition-colors ${repeat ? "text-[#1ED760]" : "text-neutral-400 hover:text-white"}`}><Repeat size={20} /></button>
                <span className="ml-2 flex items-center gap-2">
                  <button onClick={() => setMuted((v) => !v)} aria-label={muted ? "Unmute" : "Mute"} className="text-neutral-400 transition-colors hover:text-white">
                    {muted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
                  </button>
                  <input type="range" min={0} max={100} value={muted ? 0 : volume} onChange={(e) => { setVolume(Number(e.target.value)); setMuted(false); }} aria-label="Volume" className="vol w-24" style={{ background: `linear-gradient(90deg, #1ED760 ${muted ? 0 : volume}%, #3F3F46 ${muted ? 0 : volume}%)` }} />
                  <span className="w-9 text-xs font-bold text-neutral-300 tabular-nums">{muted ? 0 : volume}%</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* toast */}
      {toast && (
        <div
          role="status"
          className="toast-in fixed top-40 right-3 z-[70] w-max max-w-[min(92vw,360px)] rounded-2xl bg-[#121212] px-5 py-3 text-left text-[13px] font-semibold text-white shadow-[0_24px_44px_-16px_rgba(18,18,18,0.6)] sm:top-24 sm:right-6"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
