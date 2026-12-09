import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Jainam Jain — AI & Full-Stack Engineer | Interactive 3D Studio",
  description:
    "Interactive 3D developer studio and portfolio of Jainam Jain (Mumbai, India) — Software Developer, AI & Full-Stack Engineer across Next.js 16, React 19, Java/Spring Boot, FastAPI, PostgreSQL, and autonomous agents.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#050507] font-sans text-[#f5f7fa] selection:bg-[#22d3ee]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
