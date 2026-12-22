import { Inter } from "next/font/google";
import "./globals.css";
import { JsonLd } from "@/components/seo/JsonLd";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  metadataBase: new URL("https://algoviztool.vercel.app"),
  title: {
    default: "AlgoViz — Algorithm Visualization Lab",
    template: "%s | AlgoViz - Algorithm Visualization Lab",
  },
  description:
    "Understand algorithms and data structures through interactive, deterministic visualizers. Inspect step-by-step execution, synchronized pseudocode highlighting, and Big-O complexity profiles.",
  keywords: [
    "algorithm visualizer",
    "sorting visualizer",
    "data structures visualizer",
    "graph visualizer",
    "tree visualizer",
    "dijkstra algorithm",
    "binary search tree",
    "avl tree visualizer",
    "quicksort visualizer",
    "computer science education",
    "interactive algorithm learning",
    "algoviz",
  ],
  authors: [{ name: "AlgoViz Team", url: "https://algoviztool.vercel.app" }],
  creator: "AlgoViz",
  publisher: "AlgoViz",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-16x16.png", type: "image/png", sizes: "16x16" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "AlgoViz — Algorithm Visualization Lab",
    description:
      "Understand algorithms. See how they work with real-time deterministic step execution, synchronized pseudocode highlighting, and complexity analysis.",
    url: "https://algoviztool.vercel.app",
    siteName: "AlgoViz - Algorithm Visualization Lab",
    images: [
      {
        url: "/social/og-image.png",
        width: 1200,
        height: 630,
        alt: "AlgoViz — Algorithm Visualization Lab",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AlgoViz — Algorithm Visualization Lab",
    description:
      "Interactive algorithm and data structure visualizer with deterministic step execution and synchronized pseudocode.",
    images: ["/social/og-image.png"],
    creator: "@algoviz",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <JsonLd type="all" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const savedTheme = localStorage.getItem('theme');
                  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  const theme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
                  if (theme === 'dark') {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
