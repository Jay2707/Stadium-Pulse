import { Archivo } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import TickerBar from "@/components/TickerBar";

const archivo = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-archivo" });

export const metadata = {
  title: "StadiumPulse — AI Stadium Operations Command Center",
  description:
    "GenAI-powered navigation, crowd management, accessibility, transport, sustainability and operational intelligence for World Cup 2026 stadiums.",
};

export const viewport = { themeColor: "#0b0b0b" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={archivo.variable}>
      <body className="min-h-screen font-sans text-base antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:bg-fg focus:px-4 focus:py-2 focus:font-medium focus:text-bg"
        >
          Skip to main content
        </a>
        <TickerBar />
        <Nav />
        <main id="main-content" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <footer className="gutter flex flex-wrap justify-between gap-x-12 gap-y-2 border-t border-line py-8 text-sm text-muted">
          <p>Built for the Google × Hack2Skill GenAI Challenge, FIFA World Cup 2026 track.</p>
          <p>Powered by Gemini, with Groq as backup.</p>
        </footer>
      </body>
    </html>
  );
}
