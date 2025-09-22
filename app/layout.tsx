import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/navigation/Header";

export const metadata: Metadata = {
  title: "חטיבה 55 | Battalion 55",
  description: "בזכות היסטוריה מפוארת, למען עתיד מבטיח - Thanks to a glorious history, for a promising future",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl">
      <body>
        <Header language="he" />
        {children}
      </body>
    </html>
  );
}
