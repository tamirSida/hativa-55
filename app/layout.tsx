import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/navigation/Header";
import FirebaseProvider from "@/components/cms/FirebaseProvider";
import { AdminProvider } from "@/lib/cms/admin-context";
import DiscreteAdminAccess from "@/components/admin/discrete-admin-access";
import SimpleAdminToggle from "@/components/admin/simple-admin-toggle";
import { AccessibilityProvider } from "@/lib/accessibility/accessibility-context";
import AccessibilityMenu from "@/components/accessibility/accessibility-menu";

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
      <head>
        <link rel="preload" as="image" href="/images/hero.jpg" />
        <link rel="preload" as="image" href="/logo.svg" />
      </head>
      <body>
        <FirebaseProvider>
          <AdminProvider>
            <AccessibilityProvider>
              <Header language="he" />
              {children}
              <DiscreteAdminAccess />
              <SimpleAdminToggle />
              <AccessibilityMenu />
            </AccessibilityProvider>
          </AdminProvider>
        </FirebaseProvider>
      </body>
    </html>
  );
}
