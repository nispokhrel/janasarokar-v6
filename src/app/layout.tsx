import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ThemeProvider } from "@/components/layout/ThemeProvider";

export const metadata: Metadata = {
  title: {
    default: "जनसरोकार | Janasarokar — Citizens Watching Democracy",
    template: "%s | Janasarokar",
  },
  description:
    "Nepal's definitive civic accountability platform. Tracking 275 Members of Parliament, 48 government commitments, Nepal Constitution 2072, and verified political intelligence.",
  metadataBase: new URL("https://janasarokar.com"),
  openGraph: {
    title: "जनसरोकार | Janasarokar — Citizens Watching Democracy",
    description:
      "Nepal's definitive civic accountability platform. Tracking 275 MPs, 48 government commitments, Constitution 2072.",
    url: "https://janasarokar.com",
    siteName: "Janasarokar",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "जनसरोकार | Janasarokar — Citizens Watching Democracy",
    description: "Nepal's civic accountability platform.",
  },
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 36 36'%3E%3Crect width='36' height='36' rx='8' fill='%23CE1126'/%3E%3Cpath d='M7 18 Q18 10 29 18' fill='none' stroke='white' stroke-width='2' stroke-linecap='round'/%3E%3Cpath d='M7 18 Q18 26 29 18' fill='none' stroke='white' stroke-width='2' stroke-linecap='round'/%3E%3Ccircle cx='18' cy='18' r='4' fill='white'/%3E%3Ccircle cx='18' cy='18' r='2.4' fill='%23003070'/%3E%3C/svg%3E",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Crimson+Pro:wght@400;500;600;700;800&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700;9..40,800&family=Noto+Sans+Devanagari:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                var t = localStorage.getItem('janasarokar-theme');
                if (t === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
              })();
            `,
          }}
        />
      </head>
      <body>
        <ThemeProvider>
          <Header />
          <main style={{ minHeight: "calc(100vh - 160px)" }}>{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
