'use client'

import { useState } from 'react'
import DivinationTab from '@/components/DivinationTab'
import ChatTab from '@/components/ChatTab'
import DreamTab from '@/components/DreamTab'
import PaipanTab from '@/components/PaipanTab'

const tabs = [
  { key: 'divination', label: '起卦', icon: '✨' },
  { key: 'chat', label: '问答', icon: '💬' },
  { key: 'dream', label: '解梦', icon: '🌙' },
  { key: 'paipan', label: '排盘', icon: '☯' },
] as const

type TabKey = typeof tabs[number]['key']

export default function HomePage() {
  const [tab, setTab] = useState<TabKey>('divination')

  return (
    <div className="flex flex-col h-screen max-w-lg mx-auto">
      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {tab === 'divination' && <DivinationTab />}
        {tab === 'chat' && <ChatTab />}
        {tab === 'dream' && <DreamTab />}
        {tab === 'paipan' && <PaipanTab />}
      </div>

      {/* Bottom Nav */}
      <nav className="flex border-t border-[var(--border)] bg-[var(--bg)] shrink-0">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 flex flex-col items-center py-2.5 transition-all ${
              tab === t.key ? 'text-[var(--mystic-brown)]' : 'text-[var(--subtle-text)]'
            }`}
          >
            <span className={`text-xl mb-0.5 ${
              tab === t.key
                ? 'w-9 h-9 flex items-center justify-center rounded-full bg-gradient-to-r from-[var(--mystic-brown)] to-[var(--soft-brown)] text-white shadow-md text-base'
                : ''
            }`}>
              {t.icon}
            </span>
            <span className="text-[10px] font-medium">{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
