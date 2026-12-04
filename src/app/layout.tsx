import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ProgressProvider } from "@/components/ProgressProvider";
import { TutorProvider } from "@/components/TutorContext";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "EngiVerse AI — Interactive Engineering Learning Lab",
  description: "From engineering concepts to practical understanding, powered by Gemini.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-slate-50 text-slate-900 antialiased">
        <ProgressProvider>
          <TutorProvider>
            <AppShell>{children}</AppShell>
          </TutorProvider>
        </ProgressProvider>
      </body>
    </html>
  );
}
