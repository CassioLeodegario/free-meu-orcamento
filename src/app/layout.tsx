import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppWrapper } from "@/context";
import Header from "@/components/Header";
import { Toaster } from "sonner";
import Head from "next/head";
import HeaderWrapper from "@/components/HeaderWrapper";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Meu Orçamento",
  description: "Crie seus orçamentos de forma simples, rápida, sem anúncios para te incomodar",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://free.meuorcamento.com",
    title: "Meu Orçamento",
    description: "Criação de orçamentos online de forma gratuita e sem anúncios",
    siteName: "Meu Orçamento | Orçamento Online",
    images: [
      {
        url: "https://free.meuorcamento.com/print_invoice.png",
        width: 800,
        height: 600,
        alt: "Meu Orçamento",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AppWrapper>
          <HeaderWrapper />
          {children}
          <Toaster position="top-right" />
        </AppWrapper>
      </body>
    </html>
  );
}
