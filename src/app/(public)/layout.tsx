import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { Toaster } from "react-hot-toast";
import "../globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Sankara Nationals Football Club",
    template: "%s | Sankara Nationals",
  },
  description:
    "Official website of Sankara Nationals Football Club. News, fixtures, results, players, and membership.",
  keywords: [
    "football",
    "soccer",
    "club",
    "Sankara Nationals",
    "Premier League",
    "fixtures",
    "results",
    "players",
  ],
  authors: [{ name: "Sankara Nationals FC" }],
  creator: "Sankara Nationals FC",
  publisher: "Sankara Nationals FC",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: "https://sankaranationals.com",
    siteName: "Sankara Nationals Football Club",
    title: "Sankara Nationals Football Club",
    description: "Official website of Sankara Nationals Football Club.",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Sankara Nationals Football Club",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sankara Nationals Football Club",
    description: "Official website of Sankara Nationals Football Club.",
    images: ["/images/og-image.jpg"],
  },
  verification: {
    google: "google-site-verification-code",
  },
};

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakarta.variable} ${mono.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen bg-background font-sans antialiased">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Navbar />
        <main id="main-content" className="pt-16" role="main">
          {children}
        </main>
        <Footer />
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "var(--color-background-secondary)",
              color: "var(--color-text-primary)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-lg)",
              padding: "1rem 1.25rem",
              boxShadow: "var(--shadow-xl)",
            },
            success: {
              iconTheme: {
                primary: "var(--color-success)",
                secondary: "var(--color-success-foreground)",
              },
            },
            error: {
              iconTheme: {
                primary: "var(--color-error)",
                secondary: "var(--color-error-foreground)",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
