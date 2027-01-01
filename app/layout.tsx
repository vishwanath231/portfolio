import type { Metadata, Viewport } from "next";
import { Archivo, Martian_Mono, Newsreader } from "next/font/google";
import localFont from "next/font/local";
import { Cursor } from "@/components/Cursor";
import { Header } from "@/components/Header";
import { Index } from "@/components/Index";
import { Opening } from "@/components/Opening";
import { Settle } from "@/components/Settle";
import { SignalField } from "@/components/SignalField";
import { TransitionProvider } from "@/components/Transition";
import { fullName, site } from "@/content/portfolio";
import { settleEarly } from "@/lib/settle";
import "./globals.css";

const grotesk = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-grotesk" });
const text = Newsreader({ subsets: ["latin"], variable: "--font-text" });
const mono = Martian_Mono({ subsets: ["latin"], axes: ["wdth"], variable: "--font-mono", preload: false });

/* Archivo's capitals at the one weight the name uses: 6KB instead of 90, so the
   name and the opening do not wait for the rest of the family. */
const name = localFont({
  src: "./fonts/archivo-caps.woff2",
  weight: "800",
  variable: "--font-name",
  adjustFontFallback: false,
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${fullName}, ${site.role}`, template: `%s, ${fullName}` },
  description: site.description,
  openGraph: { type: "website", siteName: fullName },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#101113", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${grotesk.variable} ${text.variable} ${mono.variable} ${name.variable}`} suppressHydrationWarning>
      <body>
        <script type="module" dangerouslySetInnerHTML={{ __html: settleEarly }} />
        <a className="skip" href="#main">Skip to content</a>
        <Opening>
          <SignalField />
        </Opening>
        <Header />
        <Index />
        <TransitionProvider>
          <main id="main" tabIndex={-1}>{children}</main>
        </TransitionProvider>
        <Cursor />
        <Settle />
      </body>
    </html>
  );
}
