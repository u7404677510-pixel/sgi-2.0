import type { Metadata } from "next";
import "./globals.css";
import { JarvisLayout } from "@/components/jarvis";
import { FirebaseProvider } from "@/components/FirebaseProvider";

export const metadata: Metadata = {
  title: "SAS JOEL | S.G.I 2.0",
  description: "Système de Gestion des Interventions - SAS JOEL",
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
