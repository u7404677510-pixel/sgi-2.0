import type { Metadata } from "next";
import "./globals.css";
import { JarvisLayout } from "@/components/jarvis";
import { FirebaseProvider } from "@/components/FirebaseProvider";

export const metadata: Metadata = {
  title: "Joel Systems | Facturation Intelligente",
  description: "Système de facturation avancé avec interface JARVIS",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="antialiased">
        <FirebaseProvider>
          <JarvisLayout>
            {children}
          </JarvisLayout>
        </FirebaseProvider>
      </body>
    </html>
  );
}
