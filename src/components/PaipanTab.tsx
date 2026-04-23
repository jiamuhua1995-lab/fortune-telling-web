'use client'

import { useState } from 'react'

export default function PaipanTab() {
  const [loading, setLoading] = useState(true)

  function handleReload() {
    setLoading(true)
    const iframe = document.querySelector<HTMLIFrameElement>('#paipan-iframe')
    if (iframe) iframe.src = iframe.src
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-2">
        <div className="w-10 h-10 rounded-full bg-[var(--lavender)] flex items-center justify-center text-xl">☯</div>
        <div className="flex-1">
          <div className="text-xl font-bold text-[var(--deep-text)]">八字排盘</div>
          <div className="text-xs text-[var(--subtle-text)]">输入生辰，精准排盘</div>
        </div>
        <button
          onClick={handleReload}
          className="w-9 h-9 rounded-full bg-[var(--lavender)]/50 flex items-center justify-center text-[var(--mystic-brown)] hover:bg-[var(--lavender)] transition"
        >
          🔄
        </button>
      </div>

      {/* WebView */}
      <div className="flex-1 mx-4 mb-2 rounded-[20px] shadow-lg overflow-hidden bg-white relative">
        <iframe
          id="paipan-iframe"
          src="https://www.zydx.top/paipan.php"
          className="w-full h-full border-0"
          onLoad={() => setLoading(false)}
        />
        {loading && (
          <div className="absolute inset-0 bg-white/80 flex flex-col items-center justify-center">
            <div className="w-8 h-8 border-3 border-[var(--mystic-brown)] border-t-transparent rounded-full animate-spin" />
            <p className="text-[13px] text-[var(--subtle-text)] mt-3">正在加载排盘工具...</p>
          </div>
        )}
      </div>
    </div>
  )
}
