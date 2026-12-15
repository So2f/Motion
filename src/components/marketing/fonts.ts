import { Geist } from "next/font/google";

/** The public site's font. Shared, because dialogs render outside the page's wrapper. */
export const geist = Geist({ subsets: ["latin"] });
