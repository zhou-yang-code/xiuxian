import type { Metadata } from 'next'
import './globals.css'
import Link from 'next/link'
import { Sword, BookOpen, Map, Store, Users, Home } from 'lucide-react'
import UserHeader from '@/components/UserHeader'
import LoginButton from '@/components/LoginButton'

export const metadata: Metadata = {
  title: '修仙世界 - 踏入仙途',
  description: '一个充满仙侠色彩的修仙世界',
}

const navItems = [
  { href: '/', label: '首页', icon: Home },
  { href: '/cultivation', label: '修炼', icon: BookOpen },
  { href: '/skills', label: '功法', icon: Sword },
  { href: '/items', label: '物品', icon: Store },
  { href: '/sects', label: '宗门', icon: Users },
  { href: '/map', label: '地图', icon: Map },
]

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-dark-900 text-dark-100">
        <header className="fixed top-0 left-0 right-0 z-50 bg-dark-800/95 backdrop-blur-sm border-b border-dark-600">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl">⚔️</span>
              <span className="text-xl font-bold glow-text">修仙世界</span>
            </Link>
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-dark-300 hover:text-dark-100 hover:bg-dark-700 transition-all"
                >
                  <item.icon size={18} />
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>
            
            {/* 用户信息 */}
            <div className="flex items-center gap-3">
              <UserHeader />
              <LoginButton />
            </div>
          </div>
        </header>

        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-dark-800/95 backdrop-blur-sm border-t border-dark-600">
          <div className="flex justify-around py-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center gap-0.5 px-3 py-1 text-dark-400 hover:text-spirit-400 transition-colors"
              >
                <item.icon size={20} />
                <span className="text-xs">{item.label}</span>
              </Link>
            ))}
          </div>
        </nav>

        <main className="pt-16 pb-20 md:pb-0">
          {children}
        </main>
      </body>
    </html>
  )
}