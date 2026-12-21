import { Bricolage_Grotesque } from "next/font/google";

// Public-site heading face, self-hosted by Next. Applied on the public-site wrapper only,
// so the portal never loads it. Body text stays Fraunces (root layout) and Inter.
const head = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz", "wdth"], variable: "--font-head", display: "swap" });

export const siteFontClass = head.variable;
