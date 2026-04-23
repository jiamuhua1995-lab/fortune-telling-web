'use client'

import { useState, useRef, useEffect } from 'react'
import { chatWithAI, ChatMessage } from '@/lib/ai'

interface Msg {
  id: string
  role: 'user' | 'assistant'
  text: string
  time: string
}

let msgId = 0
function newId() { return `msg-${++msgId}` }
function timeStr() { const d = new Date(); return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}` }

export default function ChatTab() {
  const [messages, setMessages] = useState<Msg[]>([
    { id: 'welcome', role: 'assistant', text: '你好，我是玄机大师 ☯\n\n我精通周易、八字、梅花易数、风水等传统玄学。\n\n• 输入文字提问\n• 描述你的困惑\n• 我来为你解答', time: timeStr() }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, loading])

  async function handleSend() {
    const text = input.trim()
    if (!text || loading) return
    setInput('')
    const userMsg: Msg = { id: newId(), role: 'user', text, time: timeStr() }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    try {
      const recent = messages.filter(m => m.role === 'user' || (m.role === 'assistant' && !m.text.includes('我是玄机大师')))
        .slice(-20)
        .map(m => ({ role: m.role, content: m.text } as ChatMessage))
      recent.push({ role: 'user', content: text })
      const reply = await chatWithAI(recent)
      setMessages(prev => [...prev, { id: newId(), role: 'assistant', text: reply, time: timeStr() }])
    } catch {
      setMessages(prev => [...prev, { id: newId(), role: 'assistant', text: '网络不太稳定，请稍后重试 🙏', time: timeStr() }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-3 bg-[var(--bg)]/95">
        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[var(--mystic-brown)] to-[var(--soft-brown)] flex items-center justify-center shadow text-lg text-white">☯</div>
        <div>
          <div className="text-lg font-bold text-[var(--deep-text)]">玄机大师</div>
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--success)]" />
            <span className="text-[11px] text-[var(--subtle-text)]">在线</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
        {messages.map(msg => (
          <ChatBubble key={msg.id} msg={msg} />
        ))}
        {loading && (
          <div className="flex items-start gap-2.5">
            <span className="w-[34px] h-[34px] rounded-full bg-[var(--lavender)] flex items-center justify-center text-[15px] shrink-0">☯</span>
            <div className="w-6 h-6 border-2 border-[var(--mystic-brown)] border-t-transparent rounded-full animate-spin mt-1" />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex items-center gap-2 px-4 py-2.5 bg-[var(--bg)]/95">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
          placeholder="问点什么..."
          className="flex-1 px-4 py-2.5 rounded-[22px] border border-[#E6E0ED] bg-[#F5F3F7] text-sm focus:outline-none focus:border-[var(--mystic-brown)]/50"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || loading}
          className="w-10 h-10 rounded-full flex items-center justify-center text-lg disabled:opacity-40 transition hover:bg-[var(--lavender)]"
        >
          ➤
        </button>
      </div>
    </div>
  )
}

function ChatBubble({ msg }: { msg: Msg }) {
  const isUser = msg.role === 'user'
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} items-start gap-2.5`}>
      {!isUser && <span className="w-[34px] h-[34px] rounded-full bg-[var(--lavender)] flex items-center justify-center text-[15px] shrink-0">☯</span>}
      <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`max-w-[280px] px-3.5 py-2.5 rounded-[18px] shadow-sm text-[15px] leading-relaxed whitespace-pre-wrap ${
          isUser
            ? 'bg-gradient-to-r from-[var(--mystic-brown)] to-[var(--soft-brown)] text-white'
            : 'bg-white text-[var(--deep-text)]'
        }`}>
          {msg.text}
        </div>
        <span className="text-[10px] text-[var(--subtle-text)]/60 mt-1">{msg.time}</span>
      </div>
      {isUser && <span className="w-[34px] h-[34px] rounded-full bg-[var(--soft-brown)]/30 flex items-center justify-center text-sm shrink-0">🙋</span>}
    </div>
  )
}
