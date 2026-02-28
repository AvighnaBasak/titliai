import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const jetBrainsMono = localFont({
  src: "../assets/JetBrainsMono-Medium.ttf",
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Titli - Eco-Friendly AI Study Companion",
  description: "A high-intelligence AI chatbot with near-zero water usage, powered by Groq's ultra-efficient LPU chips.",
  keywords: ["AI", "eco-friendly AI", "Groq", "privacy", "green AI", "study companion", "DeepSeek"],
  authors: [{ name: "Titli" }],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "Titli AI",
    statusBarStyle: "default",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="Titli AI" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="theme-color" content="#F5A7B0" />
      </head>
      <body
        className={`${jetBrainsMono.variable} font-mono antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
