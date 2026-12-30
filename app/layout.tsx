import type { Metadata } from "next";
import { Inter, Noto_Serif, Source_Code_Pro } from "next/font/google";
import { applyPreferencesScript } from "@/lib/preferences-script";
import "./globals.css";

// Downloaded when the site is built and served from the site itself, not from Google
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

// Only fetched by the browser when someone picks these fonts
const notoSerif = Noto_Serif({ subsets: ["latin"], variable: "--font-noto-serif", preload: false });
const sourceCodePro = Source_Code_Pro({ subsets: ["latin"], variable: "--font-source-code-pro", preload: false });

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
