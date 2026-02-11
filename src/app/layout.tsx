import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const jetBrainsMono = localFont({
  src: "../assets/JetBrainsMono-Medium.ttf",
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Titli - Your Local AI Study Companion",
  description: "A brilliant AI that runs entirely in your browser. Zero water consumption, 100% privacy.",
  keywords: ["AI", "local AI", "WebLLM", "privacy", "green AI", "study companion"],
  authors: [{ name: "Titli" }],
  icons: {
    icon: "/favicon.ico",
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
        className={`${jetBrainsMono.variable} font-mono antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
