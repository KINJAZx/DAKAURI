import { Bricolage_Grotesque } from "next/font/google";

// The width axis gives public headings their narrow poster shape. The CMS keeps the root font.
export const poster = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--font-poster",
  display: "swap",
});
