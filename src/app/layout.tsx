import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import "./globals.css";

// Fonts are downloaded at build time and served from our own domain,
// so visitors never make a request to Google.
const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "World Economic Atlas",
  description:
    "An interactive atlas of the world's economic archetypes, political systems, productive structures and development indicators.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sourceSerif.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="h-full overflow-hidden font-sans">
        {/* First stop for keyboard users: jump past the navigation. Visible only when focused. */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-sm focus:bg-surface-raised focus:px-3 focus:py-2 focus:text-sm focus:text-ink focus:outline focus:outline-1 focus:outline-accent"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
