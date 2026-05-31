import type { Metadata, Viewport } from "next";
import { Manrope, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { TelegramProvider } from "@/lib/telegram/TelegramProvider";
import { config } from "@/lib/config";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(config.app.miniAppUrl),
  title: `${config.app.name} — обмен валют`,
  description:
    "Профессиональный обмен RUB / VND / USDT. Выгодный курс, безопасные сделки, поддержка 24/7.",
  openGraph: {
    title: `${config.app.name} — обмен валют`,
    description: "Безопасный обмен валют через Telegram Mini App.",
    url: config.app.miniAppUrl,
    siteName: config.app.name,
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#f4f6fb",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      suppressHydrationWarning
      className={`${manrope.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <Script
          src="https://telegram.org/js/telegram-web-app.js"
          strategy="beforeInteractive"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--bg)] text-[var(--text)]">
        <TelegramProvider>{children}</TelegramProvider>
      </body>
    </html>
  );
}
