import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "İKLEV — İzmir Karşıyaka Lisesi Eğitim Vakfı",
  description:
    "1996'dan bu yana İzmir Karşıyaka Liseli öğrencilerin yanında. Burs programları, kültürel etkinlikler ve okul destekleri.",
  metadataBase: new URL("https://www.iklev.org.tr"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`${inter.className} h-full`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
