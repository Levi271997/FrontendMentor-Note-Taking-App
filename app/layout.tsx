import type { Metadata } from "next";
import localFont from "next/font/local";
import { applyPreferencesScript } from "@/lib/preferences-script";
import "./globals.css";

const inter = localFont({
  variable: "--font-inter",
  src: [
    { path: "./fonts/Inter_18pt-Regular.ttf", weight: "400" },
    { path: "./fonts/Inter_18pt-Medium.ttf", weight: "500" },
    { path: "./fonts/Inter_18pt-SemiBold.ttf", weight: "600" },
    { path: "./fonts/Inter_18pt-Bold.ttf", weight: "700" },
  ],
});

// Only downloaded when someone picks these fonts
const notoSerif = localFont({
  variable: "--font-noto-serif",
  preload: false,
  src: [
    { path: "./fonts/NotoSerif-Regular.ttf", weight: "400" },
    { path: "./fonts/NotoSerif-Medium.ttf", weight: "500" },
    { path: "./fonts/NotoSerif-SemiBold.ttf", weight: "600" },
    { path: "./fonts/NotoSerif-Bold.ttf", weight: "700" },
  ],
});

const sourceCodePro = localFont({
  variable: "--font-source-code-pro",
  preload: false,
  src: [
    { path: "./fonts/SourceCodePro-Regular.ttf", weight: "400" },
    { path: "./fonts/SourceCodePro-Medium.ttf", weight: "500" },
    { path: "./fonts/SourceCodePro-SemiBold.ttf", weight: "600" },
    { path: "./fonts/SourceCodePro-Bold.ttf", weight: "700" },
  ],
});

export const metadata: Metadata = {
  title: "Notes | Note-taking web app",
  description: "Write, tag, search and archive your notes. Everything stays in your own browser.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The script below may add attributes to <html> before React starts
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${notoSerif.variable} ${sourceCodePro.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: applyPreferencesScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
