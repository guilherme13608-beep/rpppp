import type { Metadata } from "next";
import { Cinzel, Crimson_Text, Inter } from "next/font/google";
import "./globals.css";
import { ForestAtmosphere } from "@/components/ForestAtmosphere";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cinzel",
  display: "swap",
});

const crimson = Crimson_Text({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-crimson",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Grimório da Floresta — Ficha de Personagem RPG",
  description:
    "Aplicação imersiva de ficha de personagem de RPG com estética de floresta medieval encantada e persistência em tempo real.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${cinzel.variable} ${crimson.variable} ${inter.variable}`}
    >
      <body className="relative min-h-screen bg-forest-deep font-serif text-parchment-ivory antialiased selection:bg-[#c5a059]/30 selection:text-[#f8eedb]">
        <ForestAtmosphere />
        <div className="relative z-10 min-h-screen">{children}</div>
      </body>
    </html>
  );
}
