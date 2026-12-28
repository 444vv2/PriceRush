import { Fira_Sans, Fira_Sans_Condensed } from "next/font/google";

export const firaSans = Fira_Sans({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
  variable: "--font-fira-sans",
});
export const firaCondensed = Fira_Sans_Condensed({
  subsets: ["latin", "cyrillic"],
  weight: ["600"],
  variable: "--font-fira-condensed",
});
