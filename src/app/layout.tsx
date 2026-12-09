import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://bf6-weapon-stats.vercel.app"),
  title: "BF6 Weapon Stats",
  description: "Battlefield 6 weapon statistics and TTK rankings",
  verification: {
    google: "R6nOBolQisZiTjjd4wPM79lCCHHRL70FDBFM_7kqnsk",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <footer className="mt-12 border-t border-gray-300 py-6 text-center text-sm">
          <a
            href="https://github.com/yuto-moriizumi/bf6-weapon-stats"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:text-blue-600"
          >
            GitHub
          </a>
        </footer>
      </body>
    </html>
  );
}
