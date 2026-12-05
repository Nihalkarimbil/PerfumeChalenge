import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Athher Perfume Challenge | Pandikkad Panchayath MSF",
  description: "Support the Athher Perfume Challenge fundraising campaign organised by Pandikkad Panchayath MSF Committee.",
};

export const viewport: Viewport = {
  themeColor: "#190b12",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
