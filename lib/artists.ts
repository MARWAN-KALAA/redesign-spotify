/**
 * Popular artists — REAL people, supplied by the user.
 * Temporary labels only: the parent will swap in the exact names and
 * renamed files here in one edit. Show names only — never attach
 * invented songs, play counts, quotes or lyrics to these artists.
 */
export type PopularArtist = {
  name: string;
  src: string;
};

export const POPULAR_ARTISTS: PopularArtist[] = [
  { name: "Artist 1", src: "/images/artists/ab6761610000939bfc371298a0d2073432938e60.webp" },
  { name: "Artist 2", src: "/images/artists/ab67616d0000e1a3e040ca47b2f8046349ce4f49.webp" },
  { name: "Artist 3", src: "/images/artists/ab6761610000101fba31dc6479b78cac0d058306.webp" },
  { name: "Artist 4", src: "/images/artists/ab6761610000939bca51d27245adf1b0c71b326c.webp" },
  { name: "Artist 5", src: "/images/artists/ab6761610000939bd3d6c6781a76424ad79d7037.webp" },
];
