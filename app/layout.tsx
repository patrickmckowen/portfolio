import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono, Newsreader } from "next/font/google"

import "./globals.css"
import { cn } from "@/lib/utils"

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" })

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
})

const newsreader = Newsreader({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-newsreader",
})

const title = "Patrick McKowen · Product designer"
const description =
  "Patrick McKowen is a Principal Product Designer at Linktree, based in Oakland, CA, working to uplift people with humane technology."

export const metadata: Metadata = {
  metadataBase: new URL("https://www.patrickmckowen.com"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Patrick McKowen",
    title,
    description,
  },
}

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1f1f3" },
    { media: "(prefers-color-scheme: dark)", color: "#171a1c" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={cn(
        "antialiased",
        geist.variable,
        geistMono.variable,
        newsreader.variable
      )}
    >
      <body>{children}</body>
    </html>
  )
}
