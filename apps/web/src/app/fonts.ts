import { JetBrains_Mono, Rubik } from "next/font/google";

// Used by the 404 page only, so the font files are not preloaded.
export const rubik = Rubik({ subsets: ["latin", "cyrillic"], preload: false });
export const mono = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  preload: false,
});
