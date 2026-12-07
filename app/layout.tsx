import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
 title: "রেনেসাঁ | Renesa Coaching Center",
 description: "Smart coaching center management for students, attendance, fees, teachers and results.",
 manifest: "/manifest.json",
 applicationName: "Renesa Coaching Center",
 appleWebApp: { capable: true, statusBarStyle: "default", title: "রেনেসাঁ" }
};
export const viewport: Viewport = { themeColor: "#7256d8", width: "device-width", initialScale: 1, viewportFit: "cover" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
 return <html lang="bn"><body>{children}</body></html>;
}
