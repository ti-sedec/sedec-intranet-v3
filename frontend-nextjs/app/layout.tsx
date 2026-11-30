import type { Metadata } from "next";
import { Archivo, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/src/components/Header";
import Footer from "@/src/components/Footer";
import { MotionProvider } from "@/src/components/motion/MotionProvider";
import { fetchAboutVisible } from "@/src/lib/strapi";

const archivo = Archivo({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["500", "600"],
});

export const metadata: Metadata = {
  title: "SEDEC.NEWS | Portal interno da SEDEC",
  description:
    "Notícias, tutoriais, painéis e links úteis para os servidores da Secretaria de Estado de Desenvolvimento Econômico.",
  icons: {
    icon: "/favicon.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const showAbout = await fetchAboutVisible();

  return (
    <html lang="pt-BR">
      <body
        suppressHydrationWarning
        className={`${archivo.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable} antialiased`}
      >
        <MotionProvider>
          <div className="min-h-screen flex flex-col bg-[var(--color-bg)] text-[var(--color-ink)]">
            <a
              href="#conteudo"
              className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-[var(--color-ink)] focus:text-white focus:px-4 focus:py-2.5 focus:rounded focus:text-sm focus:font-semibold focus:no-underline"
            >
              Pular para o conteúdo
            </a>
            <Header showAbout={showAbout} />
            {children}
            <Footer showAbout={showAbout} />
          </div>
        </MotionProvider>
      </body>
    </html>
  );
}
