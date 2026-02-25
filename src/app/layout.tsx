import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"
  ),
  title: "Infinite Desk — Classic Mac OS on an Infinite Canvas",
  description:
    "A love letter to the original 1984 Macintosh. Explore an infinite canvas desktop with draggable icons, working apps, and pixel-perfect System 1 aesthetics.",
  openGraph: {
    title: "Infinite Desk — Classic Mac OS on an Infinite Canvas",
    description:
      "A love letter to the original 1984 Macintosh. Explore an infinite canvas desktop with draggable icons, working apps, and pixel-perfect System 1 aesthetics.",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Infinite Desk — Classic Mac OS Desktop",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Infinite Desk — Classic Mac OS on an Infinite Canvas",
    description:
      "A love letter to the original 1984 Macintosh. Explore an infinite canvas desktop with draggable icons, working apps, and pixel-perfect System 1 aesthetics.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="mac-cursor">{children}</body>
    </html>
  );
}
