import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import { PwaProvider } from "@/components/PwaManager";
import "./globals.css";

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#38bdf8",
};

export const metadata: Metadata = {
  title: "Pet das Estações — Bichinho Virtual do Lucas",
  applicationName: "Pet das Estações",
  description:
    "Cuide do seu bichinho virtual pelas quatro estações do ano! Alimente, brinque, dê banho e suba de nível.",
  appleWebApp: {
    capable: true,
    title: "Pet Lucas",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${fredoka.variable} ${nunito.variable} h-full antialiased`}
    >
      <body className="h-full overflow-hidden flex flex-col font-sans bg-sky-50 text-slate-800 selection:bg-amber-200">
        <PwaProvider>{children}</PwaProvider>
      </body>
    </html>
  );
}
