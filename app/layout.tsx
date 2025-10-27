import type React from "react"
import type { Metadata } from "next"
import { Noto_Sans_JP } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import TabBar from "@/components/tab-bar"
import AuthProvider from "@/components/auth-provider"
import { BookmarkProvider } from "@/lib/bookmark-context"
import "./globals.css"
import Script from "next/script"

const notoSansJp = Noto_Sans_JP({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-noto-sans-jp",
})

export const metadata: Metadata = {
  title: "わせメシ - 早稲田生の食を支える",
  description: "早稲田大学周辺の飲食店検索アプリ",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ja" className={notoSansJp.variable}>
      <body>
        <AuthProvider>
          <BookmarkProvider>
            <div className="flex flex-col min-h-screen">
              <main className="flex-1 pb-16">{children}</main>
              <TabBar />
            </div>
          </BookmarkProvider>
        </AuthProvider>
        <Suspense fallback={null} />
        <Analytics />
        <Script
          defer
          src={`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places`}
          strategy="beforeInteractive"
        />
      </body>
    </html>
  )
}
