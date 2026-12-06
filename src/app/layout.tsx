import type { Metadata, Viewport } from "next";
import "./globals.css";
import "aos/dist/aos.css";
import StoreProvider from "./StoreProvider";
import AosInitializer from "./AosInitializer";

export const metadata: Metadata = {
  title: "Attar Challenge | Pandikkad Panchayath MSF",
  description: "Support the Attar Challenge organised by Pandikkad Panchayath MSF Committee.",
  icons: { icon: { url: "/msfpkdlogo.jpeg", type: "image/jpeg" } },
};

export const viewport: Viewport = {
  themeColor: "#190b12",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body><StoreProvider><AosInitializer />{children}</StoreProvider></body>
    </html>
  );
}
