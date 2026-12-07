import type { Metadata, Viewport } from "next";
import "./globals.css";
import AuthGate from "@/components/AuthGate";

export const metadata: Metadata = {
  title: "LaunchDeck — Your apps, one place",
  description: "A personal launchpad for your favourite web apps.",
  manifest: "/manifest.json",
  applicationName: "LaunchDeck",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "LaunchDeck" }
};
export const viewport: Viewport = {
  themeColor: "#0b1020",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><AuthGate>{children}</AuthGate></body></html>;
}