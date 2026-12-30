import type { Metadata } from "next";
import { Geist, Barlow_Condensed } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const display = Barlow_Condensed({
  weight: "800",
  style: "italic",
  variable: "--display",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KilterCoach",
  description: "Your personal Kilterboard training assistant",
  icons: {
    icon: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${display.variable}`}
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#111111",
          minHeight: "100vh",
        }}
      >
        {children}
      </body>
    </html>
  );
}
