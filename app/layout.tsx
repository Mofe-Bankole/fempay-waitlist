import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Fempay · Campus money, built different",
  description:
    "Fempay is your campus financial companion: pay merchants, send money instantly, track your allowance and earn XP rewards. Launching first at LASU. Join the waitlist.",
  applicationName: "Fempay",
  openGraph: {
    title: "Fempay · Campus money, built different",
    description:
      "Pay, send, track your allowance and earn XP rewards, all in one campus app. Launching first at LASU.",
    type: "website",
    siteName: "Fempay",
  },
  twitter: {
    card: "summary",
    title: "Fempay · Campus money, built different",
    description: "Smart money. Smart life. Launching first at LASU.",
  },
};

export const viewport: Viewport = {
  themeColor: "#fff8ee",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${dmSans.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
