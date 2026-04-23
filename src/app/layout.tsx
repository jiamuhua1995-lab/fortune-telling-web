import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '玄机 · 周易占卜',
  description: '梅花易数起卦、AI问答、周公解梦 — 传统玄学与AI的结合',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen">{children}</body>
    </html>
  )
}
