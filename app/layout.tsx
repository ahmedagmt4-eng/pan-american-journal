import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Journal Editorial Platform", description: "Secure manuscript submission and peer-review portal." };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="en"><body>{children}</body></html>; }