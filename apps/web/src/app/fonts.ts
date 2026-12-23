import {
  Fira_Sans,
  Fira_Sans_Condensed,
  JetBrains_Mono,
  Rubik,
} from "next/font/google";

export const firaSans = Fira_Sans({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-fira-sans",
});
export const firaCondensed = Fira_Sans_Condensed({
  subsets: ["latin", "cyrillic"],
  weight: ["600", "700"],
  variable: "--font-fira-condensed",
});

// Used by the 404 page only, so the font files are not preloaded.
export const rubik = Rubik({ subsets: ["latin", "cyrillic"], preload: false });
export const mono = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  preload: false,
});
